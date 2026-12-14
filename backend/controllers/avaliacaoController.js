const { usuarios } = require('./usuariosController');
const { passeios } = require('./passeiosController');

const avaliacoes = [];

function criarAvaliacao(req, res) {
    const { passeioId, cuidadorId, nota, comentario } = req.body || {};

    if (!passeioId || !cuidadorId || nota === undefined) {
        return res.status(400).json({ mensagem: 'Informe passeioId, cuidadorId e nota!' });
    }

    const notaNum = Number(nota);
    if (Number.isNaN(notaNum) || notaNum < 1 || notaNum > 5) {
        return res.status(400).json({ mensagem: 'A nota deve ser um número entre 1 e 5!' });
    }

    const passeio = passeios.find(p => p.id === Number(passeioId));
    const cuidador = usuarios.find(u => u.id === Number(cuidadorId) && u.tipoPerfil === 'cuidador');

    if (!passeio || !cuidador) {
        return res.status(404).json({ mensagem: 'Passeio ou cuidador não encontrado!' });
    }

    const novaAvaliacao = {
        id: avaliacoes.length + 1,
        passeioId: Number(passeioId),
        cuidadorId: Number(cuidadorId),
        nota: notaNum,
        comentario: comentario || ''
    };

    avaliacoes.push(novaAvaliacao);
    return res.status(201).json(novaAvaliacao);
}

function listarAvaliacoes(req, res) {
    return res.json(avaliacoes);
}

function obterRanking(req, res) {
    const cuidadores = usuarios.filter(u => u.tipoPerfil === 'cuidador');

    const ranking = cuidadores
        .map(cuidador => {
            const doCuidador = avaliacoes.filter(a => a.cuidadorId === cuidador.id);
            const totalAvaliacoes = doCuidador.length;
            const somaNotas = doCuidador.reduce((acc, item) => acc + item.nota, 0);
            const media = totalAvaliacoes > 0
                ? Number((somaNotas / totalAvaliacoes).toFixed(1))
                : 0;

            return {
                cuidadorId: cuidador.id,
                nome: cuidador.nome,
                media,
                totalAvaliacoes
            };
        })
        .sort((a, b) => b.media - a.media || b.totalAvaliacoes - a.totalAvaliacoes);

    return res.json(ranking);
}

module.exports = {
    avaliacoes,
    criarAvaliacao,
    listarAvaliacoes,
    obterRanking
};