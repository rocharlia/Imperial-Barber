const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const db = require('./config/database');

const clienteRoutes = require('./config/routes/clienteRoutes');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const dbp = db;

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


app.get('/servicos', async (req, res) => {
  try {
    const [rows] = await dbp.query(
      'SELECT codigo, nome, preco, duracao FROM servico WHERE ativo = 1'
    );
    res.json(rows);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao buscar serviços' });
  }
});


app.get('/horarios', async (req, res) => {
  const { data } = req.query;
  if (!data) return res.status(400).json({ erro: 'Informe a data' });

  try {
    const [rows] = await dbp.query(
      `SELECT codigo, TIME_FORMAT(hora, '%H:%i') AS hora
         FROM horario
        WHERE data = ? AND disponivel = 1
        ORDER BY hora`,
      [data]
    );
    res.json(rows);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao buscar horários' });
  }
});

app.post('/agendamentos', async (req, res) => {
  const { servicoId, horarioId, nome, telefone } = req.body;

  if (!servicoId || !horarioId || !nome || !telefone) {
    return res.status(400).json({ erro: 'Preencha todos os campos' });
  }

  const fone = String(telefone).replace(/\D/g, ''); 
  let horarioReservado = false;

  try {
    const [reserva] = await dbp.query(
      'UPDATE horario SET disponivel = 0 WHERE codigo = ? AND disponivel = 1',
      [horarioId]
    );
    if (reserva.affectedRows === 0) {
      return res.status(409).json({ erro: 'Esse horário não está mais disponível' });
    }
    horarioReservado = true;

    const [[horario]] = await dbp.query(
      "SELECT DATE_FORMAT(data, '%Y-%m-%d') AS data FROM horario WHERE codigo = ?",
      [horarioId]
    );

    const [profs] = await dbp.query(
  'SELECT profissionalId AS codigo FROM servico WHERE codigo = ?',
  [servicoId]
);
if (profs.length === 0) throw new Error('Serviço não encontrado');

    let clienteId;
    const [clientes] = await dbp.query(
      'SELECT codigo FROM cliente WHERE telefone = ? LIMIT 1',
      [fone]
    );

    if (clientes.length > 0) {
      clienteId = clientes[0].codigo;
    } else {
      const [novo] = await dbp.query(
        `INSERT INTO cliente (nome, email, telefone, senha, dataCadastro)
         VALUES (?, ?, ?, ?, CURDATE())`,
        [nome, `${fone}@sem-email.com`, fone, crypto.randomBytes(8).toString('hex')]
      );
      clienteId = novo.insertId;
    }

    const [ag] = await dbp.query(
      `INSERT INTO agendamento (clienteId, servicoId, profissionalId, horarioId, data)
       VALUES (?, ?, ?, ?, ?)`,
      [clienteId, servicoId, profs[0].codigo, horarioId, horario.data]
    );

    res.status(201).json({ mensagem: 'Agendamento confirmado!', codigo: ag.insertId });
  } catch (erro) {
    console.error(erro);
    
    if (horarioReservado) {
      await dbp.query('UPDATE horario SET disponivel = 1 WHERE codigo = ?', [horarioId]).catch(() => {});
    }
    res.status(500).json({ erro: 'Erro ao agendar' });
  }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});