const {
  methodNotAllowed,
  sendError,
  setCommonHeaders
} = require('../../lib/http');
const { listSignatures } = require('../../lib/signature-store');

module.exports = async function handler(req, res) {
  setCommonHeaders(res);

  if (req.method !== 'GET') {
    return methodNotAllowed(res, ['GET']);
  }

  try {
    requireAdmin(req);
    const signatures = await listSignatures();
    res.status(200).json({ signatures });
  } catch (err) {
    sendError(res, err);
  }
};

function requireAdmin(req) {
  const adminPassword = process.env.ADMIN_PASSWORD || '';

  if (!adminPassword) {
    const err = new Error('ADMIN_PASSWORD is not configured.');
    err.statusCode = 500;
    throw err;
  }

  if (req.headers['x-admin-password'] !== adminPassword) {
    const err = new Error('Unauthorized');
    err.statusCode = 401;
    throw err;
  }
}
