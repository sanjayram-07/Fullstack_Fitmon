function parseOrigins(origins) {
  if (!origins) {
    return ['http://localhost:5173', 'http://localhost:3000'];
  }

  return origins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function createCorsOriginChecker(allowedOrigins) {
  const isProd = process.env.NODE_ENV === 'production';

  return function corsOrigin(origin, callback) {
    // Non-browser clients (curl, server-to-server, etc.) may not send Origin.
    if (!origin) {
      callback(null, true);
      return;
    }

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    // Dev convenience: allow any localhost / 127.0.0.1 port (Vite may pick 5174+).
    if (!isProd && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error(`Origin not allowed: ${origin}`), false);
  };
}

const clientOrigins = parseOrigins(process.env.CLIENT_ORIGINS);
const corsOrigin = createCorsOriginChecker(clientOrigins);

module.exports = {
  clientOrigins,
  corsOrigin,
  port: Number(process.env.PORT || 3001),
};
