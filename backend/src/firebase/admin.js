const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');

let app;

function getServiceAccount() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
    const resolvedPath = path.resolve(process.env.FIREBASE_SERVICE_ACCOUNT_PATH);
    if (!fs.existsSync(resolvedPath)) {
      throw new Error(
        `Firebase service account file not found at "${resolvedPath}". ` +
          `Set FIREBASE_SERVICE_ACCOUNT_PATH to a valid JSON key file path, or set FIREBASE_PROJECT_ID/FIREBASE_CLIENT_EMAIL/FIREBASE_PRIVATE_KEY instead.`,
      );
    }

    try {
      return require(resolvedPath);
    } catch (err) {
      throw new Error(
        `Failed to load Firebase service account JSON from "${resolvedPath}": ${err?.message || err}`,
      );
    }
  }

  if (
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    return {
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    };
  }

  return null;
}

function initializeFirebaseAdmin() {
  if (app) {
    return app;
  }

  const serviceAccount = getServiceAccount();
  if (!serviceAccount) {
    throw new Error(
      'Firebase Admin credentials are missing. Set FIREBASE_SERVICE_ACCOUNT_PATH or FIREBASE_PROJECT_ID/FIREBASE_CLIENT_EMAIL/FIREBASE_PRIVATE_KEY.',
    );
  }

  app = admin.apps.length
    ? admin.app()
    : admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });

  return app;
}

function getAuth() {
  return initializeFirebaseAdmin().auth();
}

function getDb() {
  return initializeFirebaseAdmin().firestore();
}

module.exports = {
  admin,
  getAuth,
  getDb,
  initializeFirebaseAdmin,
};
