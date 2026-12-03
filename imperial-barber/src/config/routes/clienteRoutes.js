const express = require('express');
const router = express.Router();

const {
    cadastrarCliente,
    listarClientes,
    atualizarCliente,
    excluirCliente
} = require('./controllers/clienteController');

router.post('/', cadastrarCliente);
router.get('/', listarClientes);
router.put('/:id', atualizarCliente);
router.delete('/:id', excluirCliente);

module.exports = router;