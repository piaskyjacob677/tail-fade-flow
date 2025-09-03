const express = require('express');
const passport = require('passport');
const router = express.Router();
const authCtr = require("../controllers/auth");

router.post('/registerRequest', authCtr.requireAuth, authCtr.faceRegisterRequest);
router.post('/registerResponse', authCtr.requireAuth, authCtr.faceRegisterResponse);
router.post('/loginRequest', authCtr.faceLoginRequest);
router.post('/loginResponse', authCtr.faceLoginResponse, authCtr.signin);

router.get('/google', passport.authenticate('google', {
  scope: ['profile', 'email'],
  prompt: 'consent'
}));

router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: "/" }),
  authCtr.signinGoogleOauth
);

router.get('/signout', authCtr.requireAuth, authCtr.signout);
router.post('/signup', authCtr.signup, authCtr.requireSignin, authCtr.signin);
router.post('/signin/local', authCtr.requireSignin, authCtr.signin);
router.post('/signin/jwt', authCtr.requireAuth, authCtr.signin);
router.get('/profile', authCtr.requireAuth, authCtr.getProfile);
router.put('/profile', authCtr.requireAuth, authCtr.updateProfile);
router.delete('/account', authCtr.requireAuth, authCtr.deleteAccount);
router.put('/password', authCtr.requireAuth, authCtr.updateProfile);
router.put('/onboarding', authCtr.requireAuth, authCtr.onboarding);
router.get('/onboarding', authCtr.requireAuth, authCtr.onboardingQuestions);
module.exports = router;