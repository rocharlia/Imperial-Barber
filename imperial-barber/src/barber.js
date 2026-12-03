const header = document.getElementById("header");

window.addEventListener("scroll", function () {

    if (window.scrollY > 50) {
        header.classList.add("scrolled");
    } else {
        header.classList.remove("scrolled");
    }

});

document.querySelectorAll(".link-inativo").forEach(link => {

    link.addEventListener("click", function (event) {
        event.preventDefault();
    });

});

const form = document.getElementById("formAgendamento");

const campoData = document.getElementById("data");
const campoHorario = document.getElementById("horario");
const campoServico = document.getElementById("servico");

function obterDataLocal() {

    const hoje = new Date();

    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;

}

campoData.min = obterDataLocal();

const horariosFuncionamento = [
    "09:00",
    "10:00",
    "11:00",
    "12:00",
    "13:00",
    "14:00",
    "15:00",
    "16:00",
    "17:00",
    "18:00"
];

campoData.addEventListener("change", function () {

    const dataSelecionada = campoData.value;

    campoHorario.innerHTML = "";

    if (!dataSelecionada) {

        campoHorario.innerHTML =
            '<option value="">Selecione uma data primeiro</option>';

        return;

    }

    const dataEscolhida = new Date(dataSelecionada + "T00:00:00");

    const diaSemana = dataEscolhida.getDay();

    if (diaSemana === 0) {

        campoHorario.innerHTML =
            '<option value="">Não atendemos aos domingos</option>';

        return;

    }

    const agora = new Date();

    const hoje = obterDataLocal();

    const dataEhHoje = dataSelecionada === hoje;

    const horariosDisponiveis = horariosFuncionamento.filter(horario => {

        if (!dataEhHoje) {
            return true;
        }

        const [hora, minuto] = horario.split(":").map(Number);

        const horarioMinutos = hora * 60 + minuto;

        const agoraMinutos =
            agora.getHours() * 60 + agora.getMinutes();

        return horarioMinutos > agoraMinutos;

    });


    if (horariosDisponiveis.length === 0) {

        campoHorario.innerHTML =
            '<option value="">Não há horários disponíveis</option>';

        return;

    }


    campoHorario.innerHTML =
        '<option value="">Selecione um horário</option>';


    horariosDisponiveis.forEach(horario => {

        const opcao = document.createElement("option");

        opcao.value = horario;
        opcao.textContent = horario;

        campoHorario.appendChild(opcao);

    });

});

form.addEventListener("submit", function (event) {

    event.preventDefault();

    const nome = document.getElementById("nome").value.trim();

    const telefone = document.getElementById("telefone").value.trim();

    const servico = campoServico.value;

    const data = campoData.value;

    const horario = campoHorario.value;

    if (!nome || !telefone || !servico || !data || !horario) {

        alert("Preencha todos os campos!");

        return;

    }

    if (data < obterDataLocal()) {

        alert("Escolha uma data válida!");

        return;

    }

    const dataFormatada = data.split("-").reverse().join("/");

    alert(

        "AGENDAMENTO SOLICITADO!\n\n" +

        "Cliente: " + nome + "\n" +

        "Telefone: " + telefone + "\n" +

        "Serviço: " + servico + "\n" +

        "Data: " + dataFormatada + "\n" +

        "Horário: " + horario + "\n\n" +

        "Imperial Barber agradece sua preferência!"

    );

    form.reset();

    campoData.min = obterDataLocal();

    campoHorario.innerHTML =
        '<option value="">Selecione uma data primeiro</option>';

});