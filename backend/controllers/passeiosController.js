const db = require('../database/database');

// Solicitar passeio (o tutor é quem está logado)
const solicitarPasseio = (req, res) => {
    try {
        const { pet_id, data, horario, endereco } = req.body;

        if (req.usuario.tipoPerfil !== 'tutor') {
            return res.status(403).json({ mensagem: 'Apenas tutores solicitam passeios!' });
        }

        if (!pet_id || !data || !horario || !endereco) {
            return res.status(400).json({ mensagem: 'Preencha todos os campos obrigatórios!' });
        }

        const pet = db.prepare(
            'SELECT id FROM pets WHERE id = ? AND usuario_id = ?'
        ).get(pet_id, req.usuario.id);

        if (!pet) {
            return res.status(404).json({ mensagem: 'Pet não encontrado para este tutor!' });
        }

        const resultado = db.prepare(`
            INSERT INTO passeios (tutor_id, pet_id, data, horario, endereco)
            VALUES (?, ?, ?, ?, ?)
        `).run(req.usuario.id, pet_id, data, horario, endereco);

        return res.status(201).json({
            mensagem: 'Passeio solicitado com sucesso!',
            id: resultado.lastInsertRowid
        });
    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ mensagem: 'Erro ao solicitar passeio.' });
    }
};

// Listar passeios: tutor vê os seus; cuidador vê os pendentes e os que aceitou
const listarPasseios = (req, res) => {
    let passeios;

    if (req.usuario.tipoPerfil === 'tutor') {
        passeios = db.prepare(
            'SELECT * FROM passeios WHERE tutor_id = ? ORDER BY id DESC'
        ).all(req.usuario.id);
    } else {
        passeios = db.prepare(`
            SELECT * FROM passeios
            WHERE status = 'pendente' OR cuidador_id = ?
            ORDER BY id DESC
        `).all(req.usuario.id);
    }

    return res.status(200).json(passeios);
};

// Buscar passeio por id
const buscarPasseio = (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id)) {
            return res.status(400).json({ mensagem: 'Id inválido!' });
        }

        const passeio = db.prepare('SELECT * FROM passeios WHERE id = ?').get(id);

        if (!passeio) {
            return res.status(404).json({ mensagem: 'Passeio não encontrado!' });
        }

        const ehTutor = passeio.tutor_id === req.usuario.id;
        const ehCuidador = passeio.cuidador_id === req.usuario.id;
        const pendenteParaCuidador =
            req.usuario.tipoPerfil === 'cuidador' && passeio.status === 'pendente';

        if (!ehTutor && !ehCuidador && !pendenteParaCuidador) {
            return res.status(403).json({ mensagem: 'Você não tem acesso a este passeio!' });
        }

        return res.status(200).json(passeio);
    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ mensagem: 'Erro ao buscar passeio.' });
    }
};

// Editar passeio (só o tutor dono, e só pendente)
const editarPasseio = (req, res) => {
    try {
        const id = Number(req.params.id);
        const { data, horario, endereco } = req.body;

        if (!Number.isInteger(id)) {
            return res.status(400).json({ mensagem: 'Id inválido!' });
        }

        if (!data || !horario || !endereco) {
            return res.status(400).json({ mensagem: 'Informe data, horário e endereço!' });
        }

        const passeio = db.prepare(
            'SELECT id, tutor_id, status FROM passeios WHERE id = ?'
        ).get(id);

        if (!passeio) {
            return res.status(404).json({ mensagem: 'Passeio não encontrado!' });
        }

        if (passeio.tutor_id !== req.usuario.id) {
            return res.status(403).json({ mensagem: 'Este passeio não é seu!' });
        }

        if (passeio.status !== 'pendente') {
            return res.status(409).json({ mensagem: 'Só é possível editar passeios pendentes!' });
        }

        db.prepare(`
            UPDATE passeios SET data = ?, horario = ?, endereco = ? WHERE id = ?
        `).run(data, horario, endereco.trim(), id);

        const atualizado = db.prepare('SELECT * FROM passeios WHERE id = ?').get(id);

        return res.status(200).json({
            mensagem: 'Passeio atualizado com sucesso!',
            passeio: atualizado
        });
    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ mensagem: 'Erro ao editar passeio.' });
    }
};

// Cancelar passeio (só o tutor dono, e só pendente)
const apagarPasseio = (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id)) {
            return res.status(400).json({ mensagem: 'Id inválido!' });
        }

        const passeio = db.prepare(
            'SELECT id, tutor_id, status FROM passeios WHERE id = ?'
        ).get(id);

        if (!passeio) {
            return res.status(404).json({ mensagem: 'Passeio não encontrado!' });
        }

        if (passeio.tutor_id !== req.usuario.id) {
            return res.status(403).json({ mensagem: 'Este passeio não é seu!' });
        }

        if (passeio.status !== 'pendente') {
            return res.status(409).json({ mensagem: 'Só é possível cancelar passeios pendentes!' });
        }

        db.prepare('DELETE FROM passeios WHERE id = ?').run(id);

        return res.status(200).json({ mensagem: 'Passeio cancelado com sucesso!' });
    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ mensagem: 'Erro ao cancelar passeio.' });
    }
};

// Cuidador aceita um passeio (o cuidador é quem está logado)
const aceitarPasseio = (req, res) => {
    try {
        const id = Number(req.params.id);

        if (req.usuario.tipoPerfil !== 'cuidador') {
            return res.status(403).json({ mensagem: 'Apenas cuidadores aceitam passeios!' });
        }

        const passeio = db.prepare(
            "SELECT id FROM passeios WHERE id = ? AND status = 'pendente'"
        ).get(id);

        if (!passeio) {
            return res.status(404).json({ mensagem: 'Passeio não encontrado ou já aceito!' });
        }

        db.prepare(`
            UPDATE passeios SET cuidador_id = ?, status = 'aceito' WHERE id = ?
        `).run(req.usuario.id, id);

        return res.status(200).json({ mensagem: 'Passeio aceito com sucesso!' });
    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ mensagem: 'Erro ao aceitar passeio.' });
    }
};

// Concluir passeio (só o cuidador que aceitou)
const concluirPasseio = (req, res) => {
    try {
        const id = Number(req.params.id);

        const resultado = db.prepare(`
            UPDATE passeios
            SET status = 'concluido'
            WHERE id = ? AND cuidador_id = ? AND status = 'aceito'
        `).run(id, req.usuario.id);

        if (resultado.changes === 0) {
            return res.status(400).json({
                mensagem: 'Passeio não encontrado ou não pode ser concluído!'
            });
        }

        return res.status(200).json({ mensagem: 'Passeio concluído com sucesso!' });
    } catch (erro) {
        console.error(erro);
        return res.status(500).json({ mensagem: 'Erro ao concluir passeio.' });
    }
};

module.exports = {
    solicitarPasseio,
    listarPasseios,
    buscarPasseio,
    editarPasseio,
    apagarPasseio,
    aceitarPasseio,
    concluirPasseio
};