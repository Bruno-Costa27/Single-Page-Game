const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/users.json');

function registerUser(nick, password) {
    return new Promise((resolve, reject) => {
        if (!nick || !password) {
            reject({ status: 400, error: "Nickname and password are required" });
            return;
        }

        fs.readFile(dataPath, 'utf8', (err, data) => {
            if (err) {
                reject({ status: 500, error: "Failed to read data" });
                return;
            }

            let users = [];
            try {
                users = JSON.parse(data);
            } catch (parseErr) {
                reject({ status: 500, error: "Failed to parse data" });
                return;
            }

            const userExists = users.find(user => user.nick === nick);
            if (userExists) {
                reject({ status: 400, error: "User already exists" });
                return;
            }

            const newUser = { nick, password, games: 0, victories: 0 };
            users.push(newUser);

            fs.writeFile(dataPath, JSON.stringify(users, null, 2), writeErr => {
                if (writeErr) {
                    reject({ status: 500, error: "Failed to save user" });
                    return;
                }
                resolve({ status: 200, message: "User registered successfully" });
            });
        });
    });
}

module.exports = { registerUser };
