const MAX_BODY_BYTES = 1_500_000;

function setCommonHeaders(res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return parseJson(req.body);

  let raw = '';
  let size = 0;

  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      const err = new Error('Request is too large');
      err.statusCode = 413;
      throw err;
    }
    raw += chunk;
  }

  return parseJson(raw || '{}');
}

function parseJson(raw) {
  try {
    return JSON.parse(raw);
  } catch (e) {
    const err = new Error('Invalid JSON');
    err.statusCode = 400;
    throw err;
  }
}

function sendError(res, err) {
  const status = err.statusCode || 500;
  const message = status === 500 ? 'Server error' : err.message;
  res.status(status).json({ error: message });
}

function methodNotAllowed(res, methods) {
  res.setHeader('Allow', methods.join(', '));
  res.status(405).json({ error: 'Method not allowed' });
}

module.exports = {
  MAX_BODY_BYTES,
  methodNotAllowed,
  readJsonBody,
  sendError,
  setCommonHeaders
};
