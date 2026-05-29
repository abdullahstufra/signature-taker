const {
  methodNotAllowed,
  sendError,
  setCommonHeaders
} = require('../../lib/http');
const { countSignatures } = require('../../lib/signature-store');

module.exports = async function handler(req, res) {
  setCommonHeaders(res);

  if (req.method !== 'GET') {
    return methodNotAllowed(res, ['GET']);
  }

  try {
    const count = await countSignatures();
    res.status(200).json({ count });
  } catch (err) {
    sendError(res, err);
  }
};
