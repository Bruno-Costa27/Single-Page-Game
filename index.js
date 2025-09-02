const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const { registerUser } = require('./controllers/register');
const { getRanking } = require('./controllers/ranking');

const app = express();
const PORT = 8125;

app.use(bodyParser.json());
app.post('/register', async (req, res) => {
    const { nick, password } = req.body;

    try {
        const result = await registerUser(nick, password);
        res.status(result.status).json({ message: result.message });
    } catch (err) {
        res.status(err.status || 500).json({ error: err.error });
    }
});

app.get('/ranking', async (req, res) => {
    const size = parseInt(req.query.size) || 10; 

    try {
        const result = await getRanking(size);
        res.status(result.status).json(result);
    } catch (err) {
        res.status(err.status || 500).json({ error: err.error });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
