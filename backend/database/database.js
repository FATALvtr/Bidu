const Database = require('better-sqlite3');

// Criar ou abrir o banco
const db = new Database('bidu.db');

// Ativar chaves estrangeiras
db.pragma('foreign_keys = ON');

// Criar tabela de usuários
db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        senha TEXT NOT NULL,
        tipoPerfil TEXT NOT NULL
    )
`);
// Criar tabela de pets
db.exec(`
    CREATE TABLE IF NOT EXISTS pets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER NOT NULL,
        nome TEXT NOT NULL,
        especie TEXT NOT NULL,
        raca TEXT,
        idade INTEGER,
        porte TEXT,
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )
`);
// Criar tabela de passeios
db.exec(`
    CREATE TABLE IF NOT EXISTS passeios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tutor_id INTEGER NOT NULL,
        cuidador_id INTEGER,
        pet_id INTEGER NOT NULL,
        data TEXT NOT NULL,
        horario TEXT NOT NULL,
        endereco TEXT NOT NULL,
        status TEXT DEFAULT 'pendente',
        FOREIGN KEY (tutor_id) REFERENCES usuarios(id),
        FOREIGN KEY (cuidador_id) REFERENCES usuarios(id),
        FOREIGN KEY (pet_id) REFERENCES pets(id)
    )
`);
// Criar tabela de tokens revogados (logout)
db.exec(`
    CREATE TABLE IF NOT EXISTS tokens_revogados (
        token TEXT PRIMARY KEY,
        revogado_em TEXT DEFAULT CURRENT_TIMESTAMP
    )
`);

console.log('Banco de dados BIDU conectado!');

module.exports = db;
