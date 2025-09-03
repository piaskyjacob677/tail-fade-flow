const passport = require("passport");
const catchAsync = require("../utils/catchAsync");
const User = require("mongoose").model("user");
const ActionLog = require("../models/actionLog");
const jwt = require("jsonwebtoken");
const {
    generateRegistrationOptions,
    verifyRegistrationResponse,
    generateAuthenticationOptions,
    verifyAuthenticationResponse,
} = require('@simplewebauthn/server');
const rpName = "NoShot App";
// const rpID = "sayloapp.com";
// const origin = "https://sayloapp.com:8088";

const rpID = "noshotapp.io";
const origin = "https://noshotapp.io";

exports.signup = catchAsync(async (req, res, next) => {
    const { phone, password, email } = req.body;
    const exist = await User.findOne({
        email
    });
    if (exist) {
        return next();
    }
    if (!phone) return res.status(400).send("Must type phone");
    if (!password) return res.status(400).send("Must type password");
    const user = await User.create({
        phone,
        email,
        password: User.hashPassword(password)
    });
    ActionLog.createLog({
        user: user._id,
        tag: "signup",
        description: "signed up"
    })
    next();
})
exports.signinGoogleOauth = catchAsync(async (req, res) => {
    const token = jwt.sign({
        _id: req.user._id,
        email: req.user.email,
        phone: req.user.phone
    }, process.env.JWT_SECRET);
    res.send(`<script>
        localStorage.setItem('token', '${token}');
        window.open("${req.signupMode ? "/welcome/connect-sportsbooks" : "/welcome/dashboard"}", "_self")
        </script>`);
})
exports.signin = catchAsync(async (req, res) => {
    console.log(req.user);

    res.json({
        _id: req.user._id,
        email: req.user.email,
        phone: req.user.phone,
        token: jwt.sign({
            _id: req.user._id,
            email: req.user.email,
            phone: req.user.phone
        }, process.env.JWT_SECRET)
    })
})
exports.signout = catchAsync(async (req, res, next) => {
    res.json({
        message: "success"
    });
})
exports.getProfile = catchAsync(async (req, res) => {
    res.json({
        _id: req.user._id,
        email: req.user.email,
        phone: req.user.phone,
        isPublic: req.user.isPublic,
        emailNotification: req.user.emailNotification,
        pushNotification: req.user.pushNotification,
        existPassword: !!req.user.password
    })
})
exports.updateProfile = catchAsync(async (req, res) => {
    const { phone, oldPassword, password, isPublic, emailNotification, pushNotification } = req.body;
    const user = await User.findById(req.user._id);
    if (phone) user.phone = phone;
    if (typeof isPublic !== "undefined") user.isPublic = isPublic;
    if (typeof emailNotification !== "undefined") user.emailNotification = emailNotification;
    if (typeof pushNotification !== "undefined") user.pushNotification = pushNotification;
    if (password) {
        if (!User.verifyPasswordStyle(password)) throw "Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.";
        else if (!user.password) user.password = User.hashPassword(password);
        else if (user.comparePassword(oldPassword)) user.password = User.hashPassword(password);
        else throw "Current password is incorrect.";
    }
    await user.save();
    res.json({
        _id: user._id,
        email: user.email,
        phone: user.phone,
        isPublic: user.isPublic,
        emailNotification: user.emailNotification,
        pushNotification: user.pushNotification,
        existPassword: !!user.password
    })
})
exports.deleteAccount = catchAsync(async (req, res) => {
    await User.findByIdAndDelete(req.user._id);
    res.json({
        message: "success"
    })
})
exports.requireSignin = catchAsync(async (req, res, next) => {
    passport.authenticate("local", { session: false }, (err, user, info) => {
        if (err) return next(err);
        if (info) return res.status(401).send(info.message);
        if (!user) return res.status(401).send("Not Logged in.");
        req.user = user;
        next();
    })(req, res, next);
})
exports.requireAuth = catchAsync(async (req, res, next) => {
    passport.authenticate("jwt", { session: false }, (err, user, info) => {
        if (err) return next(err);
        if (info) return res.status(401).send(info.message);
        if (!user) return res.status(401).send("Not Logged in.");
        req.user = user;
        next();
    })(req, res, next);
})
exports.onboarding = catchAsync(async (req, res) => {
    const { question, answer } = req.body;
    const user = await User.findById(req.user._id);
    if (user.onboardingQuestions.find(v => v.question === question)) return res.status(400).send("Already answered!");
    user.onboardingQuestions.push({ question, answer });
    if (question === "username") user.username = answer;
    if (question === "averageBet") user.unit = Number(answer.replace("$", ""));
    await user.save();
    res.send("Success!");
})
exports.onboardingQuestions = catchAsync(async (req, res) => {
    const user = await User.findById(req.user._id);
    res.send(user.onboardingQuestions);
})

exports.faceRegisterRequest = catchAsync(async (req, res) => {
    const user = { id: Buffer.from("123"), name: 'test', displayName: 'Test User' };

    const options = await generateRegistrationOptions({
        rpName,
        rpID,
        userID: user.id,
        userName: user.name,
        userDisplayName: user.displayName,
        attestationType: 'none',
        authenticatorSelection: {
            userVerification: 'preferred',
            residentKey: 'discouraged',
        },
    });

    req.session.challenge = options.challenge;
    res.json(options);
})
exports.faceRegisterResponse = catchAsync(async (req, res) => {
    const body = req.body;

    const expectedChallenge = req.session.challenge;

    const verification = await verifyRegistrationResponse({
        response: body,
        expectedChallenge,
        expectedOrigin: origin,
        expectedRPID: rpID,
        requireUserVerification: false,
    });
    if (verification.verified) {
        await req.user.updateOne({
            faceCredentials: [{
                ...verification.registrationInfo.credential,
                publicKey: Buffer(verification.registrationInfo.credential.publicKey).toString("base64")
            }]
        })
        // Save credentialPublicKey, credentialID, etc. to DB
        res.sendStatus(200);
    } else {
        res.sendStatus(400);
    }
})
exports.faceLoginRequest = catchAsync(async (req, res) => {
    if (typeof req.body.email !== "string" || !req.body.email) throw "Please type Email.";
    const user = await User.findOne({ email: req.body.email }); // e.g., by email
    if (!user) throw "User not found.";
    const options = await generateAuthenticationOptions({
        allowCredentials: user.faceCredentials.map(cred => ({
            id: cred.id,
            type: 'public-key',
        })),
        userVerification: 'preferred',
        rpID,
    });
    req.session.challenge = options.challenge;
    req.session.email = user.email;
    res.json(options);
})
exports.faceLoginResponse = catchAsync(async (req, res, next) => {
    const body = req.body;
    if (!req.session.challenge || !req.session.email) throw "Error ocoured.";
    const expectedChallenge = req.session.challenge;
    const user = await User.findOne({ email: req.session.email }); // e.g., by email

    const dbCred = user.faceCredentials.find(cred => cred.id === body.id);

    const verification = await verifyAuthenticationResponse({
        response: body,
        expectedChallenge,
        expectedOrigin: origin,
        expectedRPID: rpID,
        credential: {
            counter: dbCred.counter,
            publicKey: Buffer.from(dbCred.publicKey, "base64"),
            id: dbCred.id,
            transports: dbCred.transports || [],
        },
        requireUserVerification: false,
    });

    if (verification.verified) {
        req.user = user;
        next();
    } else {
        res.sendStatus(400);
    }
})