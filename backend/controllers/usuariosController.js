
const bcrypt = require('bcryptjs');

const usuarios = [];

async function cadastrarUsuario(req, res) {
    const { nome, email, senha, tipoPerfil } = req.body;

    // Verificar campos obrigatórios
    if (!nome || !email || !senha || !tipoPerfil) {
        return res.status(400).json({
            mensagem: 'Preencha todos os campos!'
        });
    }

    // Validar tipo de perfil
    if (!['tutor', 'cuidador'].includes(tipoPerfil)) {
        return res.status(400).json({
            mensagem: 'Perfil inválido!'
        });
    }

    // Verificar e-mail duplicado
    const usuarioExistente = usuarios.find(
        usuario => usuario.email === email
    );

    if (usuarioExistente) {
        return res.status(409).json({
            mensagem: 'E-mail já cadastrado!'
        });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    // Criar usuário
    const novoUsuario = {
        id: usuarios.length + 1,
        nome,
        email,
        senha: senhaHash,
        tipoPerfil
    };

    usuarios.push(novoUsuario);

    return res.status(201).json({
        mensagem: 'Usuário cadastrado com sucesso!',
        usuario: {
            id: novoUsuario.id,
            nome: novoUsuario.nome,
            email: novoUsuario.email,
            tipoPerfil: novoUsuario.tipoPerfil
        }
    });
}

function listarUsuarios(req, res) {
    const listaSegura = usuarios.map(({ senha, ...usuario }) => usuario);

    return res.status(200).json(listaSegura);
}

module.exports = {
    usuarios,
    cadastrarUsuario,
    listarUsuarios
};
