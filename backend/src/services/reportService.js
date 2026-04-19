const { generateSessionInsights } = require('./geminiService');
const { getCollection } = require('../db/mongo');

async function saveSessionSummary(summary) {
  const sessions = getCollection('sessions');
  const now = new Date();

  await sessions.updateOne(
    { sessionId: summary.sessionId },
    {
      $setOnInsert: { createdAt: now },
      $set: { ...summary, updatedAt: now },
    },
    { upsert: true },
  );

  return summary.sessionId;
}

async function buildSessionReport(summary) {
  const firestoreId = await saveSessionSummary(summary);
  const insights = await generateSessionInsights(summary);

  if (firestoreId) {
    const sessions = getCollection('sessions');
    const now = new Date();
    await sessions.updateOne(
      { sessionId: firestoreId },
      { $set: { insights, insightsUpdatedAt: now, updatedAt: now } },
    );
  }

  return {
    ...summary,
    firestoreId,
    insights,
  };
}

module.exports = { buildSessionReport };
