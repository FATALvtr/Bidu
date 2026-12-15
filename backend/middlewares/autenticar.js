const jwt = require('jsonwebtoken');
const db = require('../database/database');

const autenticar = (req, res, next) => {
    const cabecalho = req.headers.authorization;

    if (!cabecalho || !cabecalho.startsWith('Bearer ')) {
        return res.status(401).json({
            mensagem: 'Token não informado!'
        });
    }

    const token = cabecalho.split(' ')[1];

    const revogado = db.prepare(
        'SELECT token FROM tokens_revogados WHERE token = ?'
    ).get(token);

    if (revogado) {
        return res.status(401).json({
            mensagem: 'Sessão encerrada. Faça login novamente!'
        });
    }

    try {
        req.usuario = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (erro) {
        return res.status(401).json({
            mensagem: 'Token inválido ou expirado!'
        });
    }
};

module.exports = autenticar;