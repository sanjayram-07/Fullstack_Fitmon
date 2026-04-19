const { ensureUserProfile } = require('../services/userService');

function tokenToFallbackUser(decodedToken) {
  if (!decodedToken) return null;

  return {
    uid: decodedToken.uid,
    name: decodedToken.name || decodedToken.email?.split('@')[0] || 'FitMon User',
    email: decodedToken.email || '',
    photoURL: decodedToken.picture || '',
    role: 'trainee',
    goals: [],
    preferences: { dominantArm: 'right', units: 'metric' },
  };
}

async function createAuthenticatedSession(req, res) {
  try {
    const user = await ensureUserProfile(req.user);
    res.json({ user });
  } catch (error) {
    console.warn('[Auth] Failed to persist user profile:', error.message);

    const fallbackUser = tokenToFallbackUser(req.user);
    if (fallbackUser) {
      res.json({
        user: fallbackUser,
        degraded: true,
        warning: 'Profile persistence is temporarily unavailable. Some features may not save.',
      });
      return;
    }

    res.status(500).json({
      message: 'Failed to initialize user profile',
    });
  }
}

module.exports = { createAuthenticatedSession };
