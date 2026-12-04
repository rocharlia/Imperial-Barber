const API = 'http://localhost:3000';

const selectServico = document.getElementById('servico');
const inputData     = document.getElementById('data');
const selectHorario = document.getElementById('horario');
const inputNome     = document.getElementById('nome');
const inputTelefone = document.getElementById('telefone');
const form          = document.getElementById('formAgendamento');


inputData.min = new Date().toLocaleDateString('en-CA');


async function carregarServicos() {
  try {
    const resp = await fetch(`${API}/servicos`);
    const servicos = await resp.json();

    selectServico.innerHTML = '<option value="">Selecione um serviço</option>';
    servicos.forEach(s => {
      const preco = Number(s.preco).toFixed(2).replace('.', ',');
      selectServico.innerHTML += `<option value="${s.codigo}">${s.nome} - R$ ${preco}</option>`;
    });
  } catch (erro) {
    console.error('Erro ao carregar serviços:', erro);
    alert('Não foi possível conectar à API.');
  }
}


inputData.addEventListener('change', async () => {
  if (!inputData.value) return;

  try {
    const resp = await fetch(`${API}/horarios?data=${inputData.value}`);
    const horarios = await resp.json();

    if (horarios.length === 0) {
      selectHorario.innerHTML = '<option value="">Sem horários nessa data</option>';
      return;
    }

    selectHorario.innerHTML = '<option value="">Selecione um horário</option>';
    horarios.forEach(h => {
      selectHorario.innerHTML += `<option value="${h.codigo}">${h.hora}</option>`;
    });
  } catch (erro) {
    console.error('Erro ao carregar horários:', erro);
  }
});


form.addEventListener('submit', async (e) => {
  e.preventDefault();

  if (!selectServico.value || !selectHorario.value) {
    alert('Escolha o serviço, a data e o horário.');
    return;
  }

  try {
    const resp = await fetch(`${API}/agendamentos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        servicoId: selectServico.value,
        horarioId: selectHorario.value,
        nome: inputNome.value,
        telefone: inputTelefone.value
      })
    });

    const dados = await resp.json();
    alert(resp.ok ? dados.mensagem : dados.erro);

    if (resp.ok) {
      form.reset();
      selectHorario.innerHTML = '<option value="">Selecione uma data primeiro</option>';
      carregarServicos();
    }
  } catch (erro) {
    console.error('Erro ao agendar:', erro);
    alert('Erro de conexão com a API.');
  }
});

carregarServicos();