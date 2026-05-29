const {
  methodNotAllowed,
  readJsonBody,
  sendError,
  setCommonHeaders
} = require('../lib/http');
const { addSignature } = require('../lib/signature-store');

module.exports = async function handler(req, res) {
  setCommonHeaders(res);

  if (req.method !== 'POST') {
    return methodNotAllowed(res, ['POST']);
  }

  try {
    const body = await readJsonBody(req);
    const count = await addSignature(body);
    res.status(201).json({ ok: true, count });
  } catch (err) {
    sendError(res, err);
  }
};
