const { usuarios } = require('./usuariosController');

const pets = [];

function cadastrarPet(req, res) {
    const { nome, especie, tutorId } = req.body || {};

    if (!nome || !especie || !tutorId) {
        return res.status(400).json({ mensagem: 'Preencha todos os campos!' });
    }

    const tutor = usuarios.find(u => u.id === tutorId && u.tipoPerfil === 'tutor');

    if (!tutor) {
        return res.status(404).json({ mensagem: 'Tutor não encontrado!' });
    }

    const novoPet = { id: pets.length + 1, nome, especie, tutorId };
    pets.push(novoPet);

    return res.status(201).json(novoPet);
}

function listarPets(req, res) {
    return res.json(pets);
}

module.exports = { pets, cadastrarPet, listarPets };