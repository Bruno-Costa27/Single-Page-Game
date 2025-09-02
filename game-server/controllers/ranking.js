const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/users.json');

function getRanking(size) {
    return new Promise((resolve, reject) => {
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

            const ranking = users
                .map(user => ({
                    nick: user.nick,
                    games: user.games,
                    victories: user.victories
                }))
                .sort((a, b) => b.victories - a.victories || b.games - a.games)
                .slice(0, size);

            resolve({ status: 200, ranking });
        });
    });
}

module.exports = { getRanking };
