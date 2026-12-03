const express = require('express');
const db = require('./config/database');

const clienteRoutes = require('./config/routes/clienteRoutes');

const app = express();
const PORT = 3000;

app.use(express.json());

app.get('/', (req, res) => {
    res.json({
        mensagem: 'API Imperial Barber funcionando!'
    });
});

app.get('/teste-banco', async (req, res) => {
    try {
        const [resultado] = await db.query(
            'SELECT DATABASE() AS banco'
        );

        res.json({
            mensagem: 'Conexão com o banco realizada!',
            banco: resultado[0].banco
        });

    } catch (erro) {
        console.error(erro);

        res.status(500).json({
            erro: 'Falha na conexão com o banco.'
        });
    }
});

app.use('/clientes', clienteRoutes);

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});