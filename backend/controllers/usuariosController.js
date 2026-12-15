
const db = require('../database/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Cadastrar usuário
const cadastrarUsuario = async (req, res) => {
    try {
        const { nome, email, senha, tipoPerfil } = req.body;

        // Validar campos
        if (!nome || !email || !senha || !tipoPerfil) {
            return res.status(400).json({
                mensagem: 'Preencha todos os campos!'
            });
        }

        if (!['tutor', 'cuidador'].includes(tipoPerfil)) {
            return res.status(400).json({
                mensagem: 'Perfil inválido!'
            });
        }

        if (senha.length < 8) {
            return res.status(400).json({
                mensagem: 'A senha precisa ter pelo menos 8 caracteres!'
            });
        }

        const emailFormatado = email.trim().toLowerCase();

        // Verificar e-mail existente
        const existente = db.prepare(
            'SELECT id FROM usuarios WHERE email = ?'
        ).get(emailFormatado);

        if (existente) {
            return res.status(409).json({
                mensagem: 'E-mail já cadastrado!'
            });
        }

        // Proteger senha
        const senhaHash = await bcrypt.hash(senha, 10);

        // Salvar usuário
        const resultado = db.prepare(`
            INSERT INTO usuarios (nome, email, senha, tipoPerfil)
            VALUES (?, ?, ?, ?)
        `).run(nome.trim(), emailFormatado, senhaHash, tipoPerfil);

        return res.status(201).json({
            mensagem: 'Usuário cadastrado com sucesso!',
            usuario: {
                id: resultado.lastInsertRowid,
                nome: nome.trim(),
                email: emailFormatado,
                tipoPerfil
            }
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro interno ao cadastrar usuário.'
        });
    }
};

// Listar usuários
const listarUsuarios = (req, res) => {
    try {
        const usuarios = db.prepare(`
            SELECT id, nome, email, tipoPerfil
            FROM usuarios
        `).all();

        return res.status(200).json(usuarios);

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao listar usuários.'
        });
    }
};
// Login de usuário
const loginUsuario = async (req, res) => {
    try {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return res.status(400).json({
                mensagem: 'Informe e-mail e senha!'
            });
        }

        const emailFormatado = email.trim().toLowerCase();

        const usuario = db.prepare(
            'SELECT * FROM usuarios WHERE email = ?'
        ).get(emailFormatado);

        // Mesma mensagem para e-mail errado ou senha errada
        if (!usuario) {
            return res.status(401).json({
                mensagem: 'E-mail ou senha inválidos!'
            });
        }

        const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

        if (!senhaCorreta) {
            return res.status(401).json({
                mensagem: 'E-mail ou senha inválidos!'
            });
        }

                const token = jwt.sign(
            { id: usuario.id, tipoPerfil: usuario.tipoPerfil },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        return res.status(200).json({
            mensagem: 'Login realizado com sucesso!',
            token,
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email,
                tipoPerfil: usuario.tipoPerfil
            }
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro interno ao fazer login.'
        });
    }
};
// Logout de usuário
const logoutUsuario = (req, res) => {
    try {
        const token = req.headers.authorization.split(' ')[1];

        db.prepare(
            'INSERT OR IGNORE INTO tokens_revogados (token) VALUES (?)'
        ).run(token);

        return res.status(200).json({
            mensagem: 'Logout realizado com sucesso!'
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao fazer logout.'
        });
    }
};
// Buscar usuário por id
const buscarUsuario = (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id)) {
            return res.status(400).json({
                mensagem: 'Id inválido!'
            });
        }

        const usuario = db.prepare(`
            SELECT id, nome, email, tipoPerfil
            FROM usuarios
            WHERE id = ?
        `).get(id);

        if (!usuario) {
            return res.status(404).json({
                mensagem: 'Usuário não encontrado!'
            });
        }

        return res.status(200).json(usuario);

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao buscar usuário.'
        });
    }
};
// Editar usuário
const editarUsuario = (req, res) => {
    try {
        const id = Number(req.params.id);
        const { nome, email } = req.body;

        if (!Number.isInteger(id)) {
            return res.status(400).json({
                mensagem: 'Id inválido!'
            });
        }
        if (req.usuario.id !== id) {   
            return res.status(403).json({
                mensagem: 'Você só pode alterar a própria conta!'
            });
        }

        if (!nome || !email) {
            return res.status(400).json({
                mensagem: 'Informe nome e e-mail!'
            });
        }

        const usuario = db.prepare(
            'SELECT id FROM usuarios WHERE id = ?'
        ).get(id);

        if (!usuario) {
            return res.status(404).json({
                mensagem: 'Usuário não encontrado!'
            });
        }

        const emailFormatado = email.trim().toLowerCase();

        // E-mail não pode pertencer a OUTRO usuário
        const emailEmUso = db.prepare(
            'SELECT id FROM usuarios WHERE email = ? AND id != ?'
        ).get(emailFormatado, id);

        if (emailEmUso) {
            return res.status(409).json({
                mensagem: 'E-mail já cadastrado!'
            });
        }

        db.prepare(`
            UPDATE usuarios
            SET nome = ?, email = ?
            WHERE id = ?
        `).run(nome.trim(), emailFormatado, id);

        return res.status(200).json({
            mensagem: 'Usuário atualizado com sucesso!',
            usuario: { id, nome: nome.trim(), email: emailFormatado }
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao editar usuário.'
        });
    }
};
// Apagar usuário
const apagarUsuario = (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id)) {
            return res.status(400).json({
                mensagem: 'Id inválido!'
            });
        }
        if (req.usuario.id !== id) {
            return res.status(403).json({
            mensagem: 'Você só pode alterar a própria conta!'
            });
        }

        const usuario = db.prepare(
            'SELECT id FROM usuarios WHERE id = ?'
        ).get(id);

        if (!usuario) {
            return res.status(404).json({
                mensagem: 'Usuário não encontrado!'
            });
        }

        // Tem pets ou passeios ligados a ele?
        const temPets = db.prepare(
            'SELECT id FROM pets WHERE usuario_id = ?'
        ).get(id);

        const temPasseios = db.prepare(`
            SELECT id FROM passeios
            WHERE tutor_id = ? OR cuidador_id = ?
        `).get(id, id);

        if (temPets || temPasseios) {
            return res.status(409).json({
                mensagem: 'Não é possível apagar: o usuário possui pets ou passeios.'
            });
        }

        db.prepare('DELETE FROM usuarios WHERE id = ?').run(id);

        return res.status(200).json({
            mensagem: 'Usuário apagado com sucesso!'
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao apagar usuário.'
        });
    }
};
module.exports = {
    cadastrarUsuario,
    listarUsuarios,
    loginUsuario,
    logoutUsuario,
    buscarUsuario,
    editarUsuario,
    apagarUsuario
};
