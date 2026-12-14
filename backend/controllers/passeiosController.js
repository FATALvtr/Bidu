const { usuarios } = require('./usuariosController');
const { pets } = require('./petsController');

const passeios = [];

function solicitarPasseio(req, res) {
    const { petId, cuidadorId, data, rota } = req.body || {};

    if (!petId || !cuidadorId || !data || !rota) {
        return res.status(400).json({ mensagem: 'Preencha todos os campos!' });
    }

    const pet = pets.find(p => p.id === petId);
    const cuidador = usuarios.find(u => u.id === cuidadorId && u.tipoPerfil === 'cuidador');

    if (!pet || !cuidador) {
        return res.status(404).json({ mensagem: 'Pet ou cuidador não encontrado!' });
    }

    const passeio = { id: passeios.length + 1, petId, cuidadorId, data, rota, status: 'solicitado' };
    passeios.push(passeio);

    return res.status(201).json(passeio);
}

function listarPasseios(req, res) {
    return res.json(passeios);
}

module.exports = { passeios, solicitarPasseio, listarPasseios, avancarPasseio };

const proximoStatus = {
    'solicitado': 'aceito',
    'aceito': 'em andamento',
    'em andamento': 'finalizado'
};

function avancarPasseio(req, res) {
    const id = Number(req.params.id);
    const passeio = passeios.find(p => p.id === id);

    if (!passeio) {
        return res.status(404).json({ mensagem: 'Passeio não encontrado!' });
    }

    if (passeio.status === 'finalizado') {
        return res.status(409).json({ mensagem: 'Passeio já finalizado!' });
    }

    passeio.status = proximoStatus[passeio.status];
    return res.json(passeio);
}