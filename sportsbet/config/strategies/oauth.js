const User = require('mongoose').model("user");
const ActionLog = require("mongoose").model("actionLog");
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
module.exports = () => {
    // Passport setup
    passport.use(new GoogleStrategy({
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: 'https://noshotapp.io/api/auth/google/callback',
        scope: ['profile', 'email'],
        passReqToCallback: true
    }, async (req, accessToken, refreshToken, profile, done) => {
        try {
            if (!profile.emails?.[0]?.value) return done(null, false);
            let user = await User.findOne({ email: profile.emails?.[0]?.value });
            if (!user) {
                user = await User.create({
                    email: profile.emails?.[0]?.value,
                    accessToken: accessToken,
                    refreshToken: refreshToken,
                });
                ActionLog.createLog({
                    user: user._id,
                    tag: "signup",
                    description: "signed up"
                });
                req.signupMode = true;
            }
            else {
                user.accessToken = accessToken;
                user.refreshToken = refreshToken;
                user = await user.save();
            }
            done(null, user);
        } catch (err) {
            done(err, null);
        }
    }));

    passport.serializeUser((user, done) => done(null, user.id));
    passport.deserializeUser(async (id, done) => {
        try {
            const user = await User.findById(id);
            done(null, user);
        } catch (err) {
            done(err, null);
        }
    });
}