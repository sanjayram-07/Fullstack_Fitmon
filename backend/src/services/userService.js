const { getCollection } = require('../db/mongo');

async function ensureUserProfile(decodedToken) {
  const users = getCollection('users');
  const uid = decodedToken.uid;
  const now = new Date();

  const defaultProfile = {
    name: decodedToken.name || decodedToken.email?.split('@')[0] || 'FitMon User',
    email: decodedToken.email || '',
    role: 'trainee',
    goals: [],
    preferences: {
      dominantArm: 'right',
      units: 'metric',
    },
  };

  const existing = await users.findOne({ uid });

  await users.updateOne(
    { uid },
    {
      $setOnInsert: {
        uid,
        createdAt: now,
        role: defaultProfile.role,
        goals: defaultProfile.goals,
        preferences: defaultProfile.preferences,
      },
      $set: {
        name: decodedToken.name || existing?.name || defaultProfile.name,
        email: decodedToken.email || existing?.email || defaultProfile.email,
        photoURL: decodedToken.picture || existing?.photoURL || '',
        updatedAt: now,
      },
    },
    { upsert: true },
  );

  const refreshed = await users.findOne({ uid }, { projection: { _id: 0 } });
  return {
    uid,
    ...(refreshed || {}),
  };
}

module.exports = { ensureUserProfile };
