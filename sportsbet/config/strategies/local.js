const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const User = require("mongoose").model("user");
module.exports = () => {
    passport.use(new LocalStrategy({
        usernameField: "email",
        passwordField: "password"
    }, async (email, password, done) => {
        try {
            const user = await User.findOne({ email });
            if (!user) return done(null, false, { message: "User not found" });
            if (!user.comparePassword(password)) return done(null, false, { message: "Incorrect password" });
            return done(null, user);
        } catch (error) {
            done(error, false);
        }
    }));
}
