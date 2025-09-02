function validateRegisterData(nick, password) {
    if (!nick || !password) {
        return false;
    }
    return true;
}

module.exports = { validateRegisterData };

