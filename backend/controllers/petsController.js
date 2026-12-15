const db = require('../database/database');

// Cadastrar pet (o tutor é quem está logado)
const cadastrarPet = (req, res) => {
    try {
        const { nome, especie, raca, idade, porte } = req.body;

        if (req.usuario.tipoPerfil !== 'tutor') {
            return res.status(403).json({ mensagem: 'Apenas tutores cadastram pets!' });
        }

        if (!nome || !especie) {
            return res.status(400).json({ mensagem: 'Informe nome e espécie do pet!' });
        }

        const resultado = db.prepare(`
            INSERT INTO pets (usuario_id, nome, especie, raca, idade, porte)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(req.usuario.id, nome.trim(), especie, raca || null, idade ?? null, porte || null);

        return res.status(201).json({
            mensagem: 'Pet cadastrado com sucesso!',
            id: resultado.lastInsertRowid
        });
    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ mensagem: 'Erro ao cadastrar pet.' });
    }
};

// Listar pets de um tutor (só os próprios)
const listarPets = (req, res) => {
    const usuario_id = Number(req.params.usuario_id);

    if (usuario_id !== req.usuario.id) {
        return res.status(403).json({ mensagem: 'Você só pode ver seus próprios pets!' });
    }

    const pets = db.prepare('SELECT * FROM pets WHERE usuario_id = ?').all(usuario_id);
    return res.status(200).json(pets);
};

// Buscar pet por id
const buscarPet = (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id)) {
            return res.status(400).json({ mensagem: 'Id inválido!' });
        }

        const pet = db.prepare('SELECT * FROM pets WHERE id = ?').get(id);

        if (!pet) {
            return res.status(404).json({ mensagem: 'Pet não encontrado!' });
        }

        if (pet.usuario_id !== req.usuario.id) {
            return res.status(403).json({ mensagem: 'Este pet não é seu!' });
        }

        return res.status(200).json(pet);
    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ mensagem: 'Erro ao buscar pet.' });
    }
};

// Editar pet (só o dono)
const editarPet = (req, res) => {
    try {
        const id = Number(req.params.id);
        const { nome, especie, raca, idade, porte } = req.body;

        if (!Number.isInteger(id)) {
            return res.status(400).json({ mensagem: 'Id inválido!' });
        }

        if (!nome || !especie) {
            return res.status(400).json({ mensagem: 'Informe nome e espécie do pet!' });
        }

        const pet = db.prepare('SELECT id, usuario_id FROM pets WHERE id = ?').get(id);

        if (!pet) {
            return res.status(404).json({ mensagem: 'Pet não encontrado!' });
        }

        if (pet.usuario_id !== req.usuario.id) {
            return res.status(403).json({ mensagem: 'Este pet não é seu!' });
        }

        db.prepare(`
            UPDATE pets
            SET nome = ?, especie = ?, raca = ?, idade = ?, porte = ?
            WHERE id = ?
        `).run(nome.trim(), especie, raca || null, idade ?? null, porte || null, id);

        const atualizado = db.prepare('SELECT * FROM pets WHERE id = ?').get(id);

        return res.status(200).json({
            mensagem: 'Pet atualizado com sucesso!',
            pet: atualizado
        });
    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ mensagem: 'Erro ao editar pet.' });
    }
};

// Apagar pet (só o dono, e sem passeios)
const apagarPet = (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id)) {
            return res.status(400).json({ mensagem: 'Id inválido!' });
        }

        const pet = db.prepare('SELECT id, usuario_id FROM pets WHERE id = ?').get(id);

        if (!pet) {
            return res.status(404).json({ mensagem: 'Pet não encontrado!' });
        }

        if (pet.usuario_id !== req.usuario.id) {
            return res.status(403).json({ mensagem: 'Este pet não é seu!' });
        }

        const temPasseios = db.prepare('SELECT id FROM passeios WHERE pet_id = ?').get(id);

        if (temPasseios) {
            return res.status(409).json({ mensagem: 'Não é possível apagar: o pet possui passeios.' });
        }

        db.prepare('DELETE FROM pets WHERE id = ?').run(id);

        return res.status(200).json({ mensagem: 'Pet apagado com sucesso!' });
    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ mensagem: 'Erro ao apagar pet.' });
    }
};

module.exports = { cadastrarPet, listarPets, buscarPet, editarPet, apagarPet };