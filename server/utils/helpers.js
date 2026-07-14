const crypto = require('crypto');

const generateSessionId = () => {
  return crypto.randomUUID();
};

module.exports = { generateSessionId };
