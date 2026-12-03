const db = require('../../database');

// POST - Cadastrar cliente
async function cadastrarCliente(req, res) {
    try {
        const { nome, email, telefone, senha } = req.body;

        if (!nome || !email || !senha) {
            return res.status(400).json({
                erro: 'Nome, email e senha são obrigatórios.'
            });
        }

        const sql = `
            INSERT INTO cliente
            (nome, email, telefone, senha, dataCadastro)
            VALUES (?, ?, ?, ?, CURDATE())
        `;

        const [resultado] = await db.query(sql, [
            nome, email, telefone || null, senha
        ]);

        res.status(201).json({
            mensagem: 'Cliente cadastrado com sucesso!',
            codigo: resultado.insertId
        });

    } catch (erro) {
        console.error(erro);
        res.status(500).json({
            erro: 'Erro ao cadastrar cliente.'
        });
    }
}

// GET - Listar clientes
async function listarClientes(req, res) {
    try {
        const [clientes] = await db.query(`
            SELECT codigo, nome, email, telefone, dataCadastro
            FROM cliente
        `);

        res.status(200).json(clientes);

    } catch (erro) {
        console.error(erro);
        res.status(500).json({
            erro: 'Erro ao consultar clientes.'
        });
    }
}

// PUT - Atualizar cliente
async function atualizarCliente(req, res) {
    try {
        const { id } = req.params;
        const { nome, email, telefone } = req.body;

        const sql = `
            UPDATE cliente
            SET nome = ?, email = ?, telefone = ?
            WHERE codigo = ?
        `;

        const [resultado] = await db.query(sql, [
            nome, email, telefone || null, id
        ]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: 'Cliente não encontrado.'
            });
        }

        res.json({
            mensagem: 'Cliente atualizado com sucesso!'
        });

    } catch (erro) {
        console.error(erro);
        res.status(500).json({
            erro: 'Erro ao atualizar cliente.'
        });
    }
}

// DELETE - Excluir cliente
async function excluirCliente(req, res) {
    try {
        const { id } = req.params;

        const [resultado] = await db.query(
            'DELETE FROM cliente WHERE codigo = ?',
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                erro: 'Cliente não encontrado.'
            });
        }

        res.json({
            mensagem: 'Cliente excluído com sucesso!'
        });

    } catch (erro) {
        console.error(erro);
        res.status(500).json({
            erro: 'Erro ao excluir cliente.'
        });
    }
}

module.exports = {
    cadastrarCliente,
    listarClientes,
    atualizarCliente,
    excluirCliente
};