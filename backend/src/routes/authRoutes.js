const express = require('express');
const router = express.Router();
const passport = require('passport');
const { Strategy: GoogleStrategy } = require('passport-google-oauth20');
const User = require('../models/User');
const authController = require('../controllers/authController');

// Configure Google OAuth Strategy if credentials are provided
const googleAuthEnabled = process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET;

if (googleAuthEnabled) {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || '/api/auth/google/callback'
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      // Check if user exists
      let user = await User.findOne({ googleId: profile.id });
      
      if (!user) {
        // Check if user exists with same email
        user = await User.findOne({ email: profile.emails[0].value });
        
        if (user) {
          // Link Google account to existing user
          user.googleId = profile.id;
          user.avatar = profile.photos[0]?.value;
          await user.save();
        } else {
          // Create new user
          user = new User({
            email: profile.emails[0].value,
            name: profile.displayName,
            googleId: profile.id,
            avatar: profile.photos[0]?.value,
            tokens: 10
          });
          await user.save();
        }
      }
      
      done(null, user);
    } catch (error) {
      done(error, null);
    }
  }));
}

// Serialize/Deserialize user
passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

// Auth routes
router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.post('/admin-login', authController.adminLogin);
router.get('/me', authController.getMe);
router.post('/logout', authController.logout);

// Google OAuth routes - only enabled when credentials are provided
if (googleAuthEnabled) {
  router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
  router.get('/google/callback', 
    passport.authenticate('google', { failureRedirect: '/login' }),
    authController.googleCallback
  );
} else {
  // Return a message when Google OAuth is not configured
  router.get('/google', (req, res) => {
    res.status(501).json({ error: 'Google OAuth is not configured. Please use email/password to sign up.' });
  });
}

// Check if Google OAuth is enabled
router.get('/status', (req, res) => {
  res.json({ googleAuthEnabled });
});

module.exports = router;
