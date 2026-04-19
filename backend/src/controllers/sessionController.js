const { getCollection } = require('../db/mongo');

function normalizeSession(doc) {
  const { _id, ...rest } = doc || {};
  const sessionId = rest.sessionId || String(_id);
  return {
    id: sessionId,
    ...rest,
    sessionId,
  };
}

async function getMyLatestSession(req, res) {
  try {
    const uid = req.user?.uid;
    if (!uid) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const sessions = getCollection('sessions');
    const doc = await sessions
      .find({ uid })
      .sort({ endedAt: -1, startedAt: -1, createdAt: -1 })
      .limit(1)
      .next();

    if (!doc) {
      return res.status(404).json({ message: 'No sessions found' });
    }

    return res.json({ session: normalizeSession(doc) });
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to load latest session',
      details: error.message,
    });
  }
}

async function getMySessionById(req, res) {
  try {
    const uid = req.user?.uid;
    if (!uid) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const id = String(req.params.id || '').trim();
    if (!id) {
      return res.status(400).json({ message: 'Missing session id' });
    }

    const sessions = getCollection('sessions');
    const doc = await sessions.findOne({ uid, sessionId: id });
    if (!doc) {
      return res.status(404).json({ message: 'Session not found' });
    }

    return res.json({ session: normalizeSession(doc) });
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to load session',
      details: error.message,
    });
  }
}

async function listMySessions(req, res) {
  try {
    const uid = req.user?.uid;
    if (!uid) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const sessions = getCollection('sessions');
    const docs = await sessions
      .find({ uid })
      .sort({ endedAt: -1, startedAt: -1, createdAt: -1 })
      .limit(200)
      .toArray();

    return res.json({
      sessions: docs.map(normalizeSession),
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to load sessions',
      details: error.message,
    });
  }
}

module.exports = { listMySessions, getMyLatestSession, getMySessionById };
