const crypto = require('crypto');

function encryptPassword(password) {
    const hash = crypto.createHash('md5').update(password).digest('hex');
    return hash;
}

function generateGameId(value) {
    const hash = crypto.createHash('md5').update(value).digest('hex');
    return hash;
}

module.exports = { encryptPassword, generateGameId };
