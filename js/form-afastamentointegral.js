// ==========================================================
// FORMULÁRIO DE SOLICITAÇÃO DE AFASTAMENTO INTEGRAL
// ==========================================================


// ==========================================================
// IDENTIFICAÇÃO DO CARGO DO SERVIDOR
// ==========================================================

const cargoDocente = document.getElementById("cargo-docente");
const cargoTae = document.getElementById("cargo-tae");
const campoCargoTae = document.getElementById("campo-cargotae");


function atualizarCampoCargo() {

    if (cargoTae.checked) {

        campoCargoTae.innerHTML = `
            <div class="campo">
                <label for="cargo">
                    Informe seu cargo:
                    <span class="obrigatorio" aria-hidden="true">*</span>
                </label>

                <input type="text"
                       name="cargo"
                       id="cargo"
                       required>
            </div>
        `;

    } else {

        campoCargoTae.innerHTML = "";

    }

}


cargoDocente.addEventListener("change", atualizarCampoCargo);
cargoTae.addEventListener("change", atualizarCampoCargo);

atualizarCampoCargo();

function obterCargo() {

    if (cargoDocente.checked) {
        return "Professor EBTT";
    }

    if (cargoTae.checked) {
        return document.getElementById("cargo")?.value.trim() || "";
    }

    return "";

}

// ==========================================================
// UNIDADE ADMINISTRATIVA DA REITORIA
// ==========================================================

const unidadeExercicio = document.getElementById("exercicio");
const campoUnidadeAdm = document.getElementById("campo-unidadm");


function atualizarUnidadeAdministrativa() {

    if (unidadeExercicio.value === "reitoria") {

        campoUnidadeAdm.innerHTML = `
            <div class="campo">
                <label for="unidadm">
                    Unidade Administrativa:
                    <span class="obrigatorio" aria-hidden="true">*</span>
                </label>

                <select name="unidadm" id="unidadm" required>

                    <option value="">
                        Selecione uma unidade administrativa
                    </option>

                    <option value="gabinete">
                        Gabinete do Reitor e demais setores vinculados
                    </option>

                    <option value="auditoria">
                        Auditoria Interna
                    </option>

                    <option value="corregedoria">
                        Corregedoria
                    </option>

                    <option value="procuradoria">
                         Procuradoria Federal
                    </option>

                    <option value="proad">
                        Pró-Reitoria de Administração – PROAD
                    </option>

                    <option value="proen">
                        Pró-Reitoria de Ensino – PROEN
                    </option>

                    <option value="progeti">
                        Pró-Reitoria de Governança, Engenharia, Tecnologia e Ingresso – PROGETI
                    </option>

                    <option value="propessoas">
                        Pró-Reitoria de Desenvolvimento, Inclusão, Diversidade e Assistência à Pessoa – PROPessoas
                    </option>

                    <option value="proeppi">
                        Pró-Reitoria de Extensão, Pesquisa, Pós-Graduação e Inovação – PROEPPI
                    </option>

                </select>
            </div>
        `;

    } else {

        campoUnidadeAdm.innerHTML = "";

    }

}


unidadeExercicio.addEventListener(
    "change",
    atualizarUnidadeAdministrativa
);

atualizarUnidadeAdministrativa();

// ==========================================================
// MÁSCARAS DE CPF E MATRÍCULA SIAPE
// ==========================================================

const campoCpf = document.getElementById("cpf");
const campoSiape = document.getElementById("matricula");


// Máscara de CPF

campoCpf.addEventListener("input", function () {

    let cpf = this.value.replace(/\D/g, "").slice(0, 11);

    cpf = cpf.replace(/(\d{3})(\d)/, "$1.$2");
    cpf = cpf.replace(/(\d{3})(\d)/, "$1.$2");
    cpf = cpf.replace(/(\d{3})(\d{1,2})$/, "$1-$2");

    this.value = cpf;

});


// Matrícula SIAPE - somente 7 dígitos

campoSiape.addEventListener("input", function () {

    this.value = this.value.replace(/\D/g, "").slice(0, 7);

});

// ==========================================================
// VALIDAÇÃO DO CPF
// ==========================================================

function validarCPF(cpf) {

    cpf = cpf.replace(/\D/g, "");

    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
        return false;
    }

    for (let posicao = 9; posicao <= 10; posicao++) {

        let soma = 0;

        for (let i = 0; i < posicao; i++) {
            soma += Number(cpf[i]) * (posicao + 1 - i);
        }

        let digito = (soma * 10) % 11;

        if (digito === 10) {
            digito = 0;
        }

        if (digito !== Number(cpf[posicao])) {
            return false;
        }

    }

    return true;

}

// ==========================================================
// VALIDAÇÃO DA MATRÍCULA SIAPE
// ==========================================================

function validarSiape(siape) {

    return /^\d{7}$/.test(siape);

}

// ==========================================================
// VALIDAÇÃO DE E-MAIL INSTITUCIONAL
// ==========================================================

function validarEmailInstitucional(email) {

    return /^[a-z0-9._%+-]+@ifc\.edu\.br$/i.test(email.trim());

}

// ==========================================================
// AUXÍLIO-TRANSPORTE
// ==========================================================

const transporteSim = document.getElementById("transporte-sim");
const transporteNao = document.getElementById("transporte-nao");
const mensagemTransporte = document.getElementById("mensagem-transporte");


function atualizarAuxilioTransporte() {

    if (transporteSim.checked) {

        mensagemTransporte.innerHTML = `
            <p class="mensagem-alerta">
                <strong>Atenção!</strong> Você deverá solicitar
                o cancelamento do auxílio-transporte e encaminhar
                o comprovante da solicitação à Gestão de Pessoas
                antes do início do afastamento integral.
            </p>
        `;

    } else {

        mensagemTransporte.innerHTML = "";

    }

}


transporteSim.addEventListener("change", atualizarAuxilioTransporte);
transporteNao.addEventListener("change", atualizarAuxilioTransporte);

atualizarAuxilioTransporte();

// ==========================================================
// LICENÇAS ANTERIORES - LC E LIP
// ==========================================================

function obterDataAtual() {

    const hoje = new Date();

    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;

}


function configurarLicencaAnterior(
    idSim,
    idNao,
    idContainer,
    idMensagem,
    idData
) {

    const radioSim = document.getElementById(idSim);
    const radioNao = document.getElementById(idNao);
    const container = document.getElementById(idContainer);
    const mensagem = document.getElementById(idMensagem);

    function atualizarCampo() {

        mensagem.innerHTML = "";

        if (radioSim.checked) {

            container.innerHTML = `
                <div class="campo">
                    <label for="${idData}">
                        Data de término da última licença:
                        <span class="obrigatorio"
                              aria-hidden="true">*</span>
                    </label>

                    <input type="date"
                           name="${idData}"
                           id="${idData}"
                           max="${obterDataAtual()}"
                           required>
                </div>
            `;

        } else {

            container.innerHTML = "";

        }

    }

    radioSim.addEventListener("change", atualizarCampo);
    radioNao.addEventListener("change", atualizarCampo);

    atualizarCampo();

}


// Licença Capacitação

configurarLicencaAnterior(
    "licenca-sim",
    "licenca-nao",
    "dadoslicencapedagio",
    "mensagemlicencapedagio",
    "data-fim-lc"
);


// Licença para Tratar de Interesses Particulares

configurarLicencaAnterior(
    "lip-sim",
    "lip-nao",
    "dadoslippedagio",
    "mensagemlippedagio",
    "data-fim-lip"
);

// ==========================================================
// AFASTAMENTO INTEGRAL ANTERIOR
// ==========================================================

const afastamentoSim = document.getElementById("afastamento-sim");
const afastamentoNao = document.getElementById("afastamento-nao");
const dadosAfastamento = document.getElementById("dadosafastpedagio");
const mensagemAfastamento = document.getElementById("mensagemafastpedagio");


function atualizarAfastamentoAnterior() {

    mensagemAfastamento.innerHTML = "";

    if (afastamentoSim.checked) {

        dadosAfastamento.innerHTML = `
            <div class="campo">
                <label for="data-inicio-afast-anterior">
                    Data de início do último afastamento:
                    <span class="obrigatorio" aria-hidden="true">*</span>
                </label>

                <input type="date"
                       name="data-inicio-afast-anterior"
                       id="data-inicio-afast-anterior"
                       max="${obterDataAtual()}"
                       required>
            </div>

            <div class="campo">
                <label for="data-fim-afast-anterior">
                    Data de término do último afastamento:
                    <span class="obrigatorio" aria-hidden="true">*</span>
                </label>

                <input type="date"
                       name="data-fim-afast-anterior"
                       id="data-fim-afast-anterior"
                       max="${obterDataAtual()}"
                       required>
            </div>
        `;

    } else {

        dadosAfastamento.innerHTML = "";

    }

}


afastamentoSim.addEventListener("change", atualizarAfastamentoAnterior);
afastamentoNao.addEventListener("change", atualizarAfastamentoAnterior);

atualizarAfastamentoAnterior();

// ==========================================================
// FUNÇÕES AUXILIARES PARA CÁLCULOS DE DATAS
// ==========================================================

// Converter a data do input em uma data local

function converterData(valor) {

    if (!valor) return null;

    const [ano, mes, dia] = valor.split("-").map(Number);

    const data = new Date(ano, mes - 1, dia);

    if (
        data.getFullYear() !== ano ||
        data.getMonth() !== mes - 1 ||
        data.getDate() !== dia
    ) {
        return null;
    }

    return data;

}


// Formatar data no padrão brasileiro

function formatarDataBR(data) {

    return data.toLocaleDateString("pt-BR");

}


// Acrescentar anos calendários a uma data

function adicionarAnos(data, quantidade) {

    const ano = data.getFullYear() + quantidade;
    const mes = data.getMonth();

    const ultimoDiaMes = new Date(ano, mes + 1, 0).getDate();

    const dia = Math.min(data.getDate(), ultimoDiaMes);

    return new Date(ano, mes, dia);

}


// Obter a data atual sem considerar o horário

function hojeSemHorario() {

    const hoje = new Date();

    return new Date(
        hoje.getFullYear(),
        hoje.getMonth(),
        hoje.getDate()
    );

}


// Identificar a modalidade pretendida

function obterNivelPosGraduacao() {

    return document.querySelector(
        'input[name="nivel"]:checked'
    )?.value || "";

}

// ==========================================================
// CÁLCULO DOS INTERSTÍCIOS - LC E LIP
// ==========================================================

function calcularPedagioLicenca(tipo, idData, idMensagem) {

    const campoData = document.getElementById(idData);
    const mensagem = document.getElementById(idMensagem);
    const nivel = obterNivelPosGraduacao();

    mensagem.innerHTML = "";

    if (!campoData) return;

    // Identificar o interstício aplicável

    let anos;

    if (tipo === "lc") {

        if (nivel === "posdoutorado") {

            mensagem.innerHTML = `
                <p>
                    O interstício referente à Licença Capacitação
                    não se aplica ao afastamento para pós-doutorado.
                </p>
            `;

            return;

        }

        anos = 2;

    } else {

        anos = nivel === "posdoutorado" ? 4 : 2;

    }

    // Aguardar o preenchimento dos campos

    if (!campoData.value || !nivel) return;

    const dataFim = converterData(campoData.value);
    const hoje = hojeSemHorario();

    // Validar a data informada

    if (!dataFim || dataFim > hoje) {

        mensagem.innerHTML = `
            <p class="mensagem-erro">
                Informe uma data de término válida,
                não posterior à data atual.
            </p>
        `;

        return;

    }

    // Calcular a data estimada de cumprimento do interstício

    const dataPedagio = adicionarAnos(dataFim, anos);

    // Exibir o resultado

    if (hoje < dataPedagio) {

        mensagem.innerHTML = `
            <p class="mensagem-alerta">
                <strong>Atenção!</strong>
                O interstício de ${anos} anos será cumprido,
                em princípio, em
                <strong>${formatarDataBR(dataPedagio)}</strong>.
                Esse requisito deverá estar atendido na data
                de protocolo do processo. Recomenda-se aguardar
                até essa data para protocolá-lo, mediante
                confirmação da Gestão de Pessoas.
            </p>
        `;

    } else {

        mensagem.innerHTML = `
            <p class="mensagem-ok">
                O interstício de ${anos} anos encontra-se
                cumprido, considerando a data informada
                e sujeito à conferência da Gestão de Pessoas.
            </p>
        `;

    }

}

// ==========================================================
// ATUALIZAÇÃO DOS PEDÁGIOS
// ==========================================================

function atualizarPedagiosLicencas() {

    calcularPedagioLicenca(
        "lc",
        "data-fim-lc",
        "mensagemlicencapedagio"
    );

    calcularPedagioLicenca(
        "lip",
        "data-fim-lip",
        "mensagemlippedagio"
    );

}


document.getElementById("form-afastamento-integral")
    .addEventListener("change", function (evento) {

        const campo = evento.target;

        if (
            campo.id === "data-fim-lc" ||
            campo.id === "data-fim-lip" ||
            campo.id === "licenca-sim" ||
            campo.id === "licenca-nao" ||
            campo.id === "lip-sim" ||
            campo.id === "lip-nao" ||
            campo.name === "nivel"
        ) {

            atualizarPedagiosLicencas();

        }

    });


atualizarPedagiosLicencas();

// ==========================================================
// FUNÇÕES AUXILIARES - CONTAGEM DE DIAS
// ==========================================================

function calcularDiasEntreDatas(inicio, fim) {

    const inicioUTC = Date.UTC(
        inicio.getFullYear(),
        inicio.getMonth(),
        inicio.getDate()
    );

    const fimUTC = Date.UTC(
        fim.getFullYear(),
        fim.getMonth(),
        fim.getDate()
    );

    return (fimUTC - inicioUTC) / 86400000;

}


function adicionarDias(data, quantidade) {

    const novaData = new Date(data);

    novaData.setDate(novaData.getDate() + quantidade);

    return novaData;

}

// ==========================================================
// INTERSTÍCIO DO AFASTAMENTO INTEGRAL ANTERIOR
// ==========================================================

function calcularPedagioAfastamento() {

    const campoInicio = document.getElementById(
        "data-inicio-afast-anterior"
    );

    const campoFim = document.getElementById(
        "data-fim-afast-anterior"
    );

    const nivel = obterNivelPosGraduacao();

    mensagemAfastamento.innerHTML = "";

    if (!afastamentoSim.checked) return;

    if (!campoInicio?.value || !campoFim?.value) return;

    const inicio = converterData(campoInicio.value);
    const fim = converterData(campoFim.value);
    const hoje = hojeSemHorario();


    // Validar as datas informadas

    if (!inicio || !fim || inicio > hoje || fim > hoje) {

        mensagemAfastamento.innerHTML = `
            <p class="mensagem-erro">
                Informe datas válidas, não posteriores
                à data atual.
            </p>
        `;

        return;

    }


    if (fim < inicio) {

        mensagemAfastamento.innerHTML = `
            <p class="mensagem-erro">
                A data de término do afastamento anterior
                não pode ser anterior à data de início.
            </p>
        `;

        return;

    }


    if (!nivel) return;


    // Calcular a duração do afastamento anterior

    const duracaoAnterior =
        calcularDiasEntreDatas(inicio, fim) + 1;


    // Considerar o primeiro dia após o afastamento

    const dataRetorno = adicionarDias(fim, 1);


    // Identificar o interstício mínimo aplicável

    const anosMinimos = nivel === "posdoutorado" ? 4 : 2;


    // Calcular o interstício mínimo legal

    const dataMinimaLegal = adicionarAnos(
        dataRetorno,
        anosMinimos
    );


    // Calcular o período equivalente ao afastamento anterior

    const dataPermanencia = adicionarDias(
        dataRetorno,
        duracaoAnterior
    );


    // Considerar a maior das duas datas

    const dataPedagio = dataPermanencia > dataMinimaLegal
        ? dataPermanencia
        : dataMinimaLegal;


    // Calcular o interstício aplicável em dias

    const diasIntersticio = calcularDiasEntreDatas(
        dataRetorno,
        dataPedagio
    );


    // Exibir o resultado

    if (hoje < dataPedagio) {

        mensagemAfastamento.innerHTML = `
            <p class="mensagem-alerta">
                <strong>Atenção!</strong><br>

                Duração do afastamento anterior:
                <strong>${duracaoAnterior} dias.</strong><br>

                Interstício estimado:
                <strong>${diasIntersticio} dias.</strong><br><br>

                Considerando as datas informadas, o
                interstício será cumprido, em princípio, em
                <strong>${formatarDataBR(dataPedagio)}</strong>.

                Esse requisito deverá estar atendido na data
                de protocolo do processo. Recomenda-se aguardar
                até essa data para protocolá-lo.

                A conferência definitiva será realizada
                pelo setor de Concessões.
            </p>
        `;

    } else {

        mensagemAfastamento.innerHTML = `
            <p class="mensagem-ok">

                Duração do afastamento anterior:
                <strong>${duracaoAnterior} dias.</strong><br>

                Interstício estimado:
                <strong>${diasIntersticio} dias.</strong><br><br>

                O interstício encontra-se cumprido,
                considerando as datas informadas.

                A conferência definitiva será realizada
                pelo setor de Concessões.
            </p>
        `;

    }

}

// ==========================================================
// ATUALIZAÇÃO DO PEDÁGIO DO AFASTAMENTO ANTERIOR
// ==========================================================

document.getElementById("form-afastamento-integral")
    .addEventListener("change", function (evento) {

        const campo = evento.target;

        if (
            campo.id === "data-inicio-afast-anterior" ||
            campo.id === "data-fim-afast-anterior" ||
            campo.id === "afastamento-sim" ||
            campo.id === "afastamento-nao" ||
            campo.name === "nivel"
        ) {

            calcularPedagioAfastamento();

        }

    });


calcularPedagioAfastamento();

// ==========================================================
// DURAÇÃO DO AFASTAMENTO PRETENDIDO
// ==========================================================

const dataInicioAfastamento = document.getElementById("data-inicio");
const dataFimAfastamento = document.getElementById("data-fim");
const campoPeriodo = document.getElementById("periodo");
const mensagemPeriodo = document.getElementById("mensagemperiodo");


function calcularDuracaoAfastamento() {

    campoPeriodo.value = "";
    mensagemPeriodo.innerHTML = "";

    if (!dataInicioAfastamento.value ||
        !dataFimAfastamento.value) {

        return;

    }

    const inicio = converterData(dataInicioAfastamento.value);
    const fim = converterData(dataFimAfastamento.value);

    if (!inicio || !fim) {

        mensagemPeriodo.innerHTML = `
            <p class="mensagem-erro">
                Informe datas válidas para o afastamento.
            </p>
        `;

        return;

    }

    if (fim < inicio) {

        mensagemPeriodo.innerHTML = `
            <p class="mensagem-erro">
                A data de término do afastamento não pode
                ser anterior à data de início.
            </p>
        `;

        return;

    }

    const totalDias = calcularDiasEntreDatas(inicio, fim) + 1;

    campoPeriodo.value = totalDias;

    const duracao = calcularDuracaoCalendario(inicio, fim);

mensagemPeriodo.innerHTML = `
    <p>
        Duração do afastamento:
        <strong>${duracao}</strong>.
    </p>
`;

// Verificar a antecedência da solicitação

const diasAntecedencia = calcularDiasEntreDatas(
    hojeSemHorario(),
    inicio
);

if (diasAntecedencia < 20) {

    mensagemPeriodo.innerHTML += `
        <p class="mensagem-erro">
            <strong>Atenção!</strong>
            A solicitação deverá ser encaminhada com
            antecedência mínima de 20 dias em relação
            à data de início pretendida do afastamento.

            A primeira data possível para início do afastamento é...
            <strong>
                ${formatarDataBR(adicionarDias(hojeSemHorario(), 20))}
            </strong>.
        </p>
    `;

} else if (diasAntecedencia < 30) {

    mensagemPeriodo.innerHTML += `
        <p class="mensagem-alerta">
            <strong>Atenção ao prazo!</strong>

            Restam apenas
            <strong>${diasAntecedencia} dias</strong>
            para o início pretendido do afastamento.

            Recomenda-se agilizar o encaminhamento da
            solicitação e acompanhar as manifestações
            da chefia imediata, da Direção ou Pró-Reitoria
            e da CIS ou CPPD, conforme a carreira,
            a fim de possibilitar a abertura do processo
            e sua análise em tempo hábil.

            O envio deste formulário não equivale
            à abertura do processo de afastamento integral.
        </p>
    `;

}

const nivel = obterNivelPosGraduacao();

const limites = {
    mestrado: 24,
    doutorado: 48,
    posdoutorado: 12
};

const limiteMeses = limites[nivel];

if (!limiteMeses) return;


// Calcular a data máxima de término

const dataMaxima = adicionarDias(
    adicionarMeses(inicio, limiteMeses),
    -1
);


// Verificar o limite da modalidade

if (fim > dataMaxima) {

    mensagemPeriodo.innerHTML += `
        <p class="mensagem-erro">
            <strong>Atenção!</strong>
            O período solicitado ultrapassa o limite máximo
            de ${limiteMeses} meses para esta modalidade.

            Considerando a data de início informada,
            o afastamento poderá se estender, no máximo,
            até <strong>${formatarDataBR(dataMaxima)}</strong>,
            observados os demais requisitos legais.
        </p>
    `;

} else {

    mensagemPeriodo.innerHTML += `
        <p class="mensagem-ok">
            O período solicitado está dentro do limite
            máximo de ${limiteMeses} meses previsto
            para esta modalidade.
        </p>
    `;

}

}


dataInicioAfastamento.addEventListener(
    "change",
    calcularDuracaoAfastamento
);

dataFimAfastamento.addEventListener(
    "change",
    calcularDuracaoAfastamento
);

calcularDuracaoAfastamento();

// ==========================================================
// CÁLCULO DE MESES CALENDÁRIOS
// ==========================================================

function adicionarMeses(data, quantidade) {

    const novaData = new Date(
        data.getFullYear(),
        data.getMonth() + quantidade,
        1
    );

    const ultimoDiaMes = new Date(
        novaData.getFullYear(),
        novaData.getMonth() + 1,
        0
    ).getDate();

    novaData.setDate(
        Math.min(data.getDate(), ultimoDiaMes)
    );

    return novaData;

}

function calcularDuracaoCalendario(inicio, fim) {

    const fimInclusivo = adicionarDias(fim, 1);

    let mesesTotais =
        (fimInclusivo.getFullYear() - inicio.getFullYear()) * 12 +
        fimInclusivo.getMonth() - inicio.getMonth();

    while (adicionarMeses(inicio, mesesTotais) > fimInclusivo) {

        mesesTotais--;

    }

    const dataReferencia = adicionarMeses(inicio, mesesTotais);

    const anos = Math.floor(mesesTotais / 12);
    const meses = mesesTotais % 12;

    const dias = calcularDiasEntreDatas(
        dataReferencia,
        fimInclusivo
    );

    const partes = [];

    if (anos > 0) {
        partes.push(`${anos} ${anos === 1 ? "ano" : "anos"}`);
    }

    if (meses > 0) {
        partes.push(`${meses} ${meses === 1 ? "mês" : "meses"}`);
    }

    if (dias > 0) {
        partes.push(`${dias} ${dias === 1 ? "dia" : "dias"}`);
    }

    return partes.join(", ");

}

document.querySelectorAll('input[name="nivel"]')
    .forEach(function (radio) {

        radio.addEventListener(
            "change",
            calcularDuracaoAfastamento
        );

    });

    // ==========================================================
// TEMPO DE EXERCÍCIO NO IFC
// ==========================================================

const campoDataIfc = document.getElementById("data-ifc");

const mensagemEstagioProbatorio = document.getElementById(
    "mensagemestagioprobatorio"
);

campoDataIfc.max = obterDataAtual();


function verificarTempoExercicio() {

    mensagemEstagioProbatorio.innerHTML = "";

    const cargo = document.querySelector(
        'input[name="tipo-cargo"]:checked'
    )?.value;

    const nivel = obterNivelPosGraduacao();

    if (!cargo || !campoDataIfc.value) return;

    const ingresso = converterData(campoDataIfc.value);
    const hoje = hojeSemHorario();


    // Validar a data de ingresso

    if (!ingresso || ingresso > hoje) {

        mensagemEstagioProbatorio.innerHTML = `
            <p class="mensagem-erro">
                Informe uma data de ingresso no IFC válida,
                não posterior à data atual.
            </p>
        `;

        return;

    }


    // Calcular o tempo de exercício

    const diasExercicio = calcularDiasEntreDatas(
        ingresso,
        hoje
    );

    const fimEstimadoProbatorio = adicionarAnos(ingresso, 3);


    // Verificar possível estágio probatório

    if (hoje < fimEstimadoProbatorio) {

        mensagemEstagioProbatorio.innerHTML += `
            <p class="mensagem-alerta">
                <strong>Atenção!</strong>
                Considerando a data de ingresso informada,
                você ainda poderá estar em estágio probatório.
            </p>
        `;

        if (cargo === "docente") {

            mensagemEstagioProbatorio.innerHTML += `
                <p>
                    Na hipótese de afastamento integral durante
                    o estágio probatório, sua contagem será
                    interrompida, sendo retomada após o retorno
                    ao exercício das atividades.
                </p>
            `;

        }

    }

    if (!nivel) return;


    // Identificar o tempo mínimo exigido

    let anosMinimos;

    if (cargo === "tae") {

        anosMinimos = nivel === "mestrado" ? 3 : 4;

    } else {

        anosMinimos = 1;

    }

    const dataRequisito = adicionarAnos(
        ingresso,
        anosMinimos
    );


    // Verificar o cumprimento do requisito

    if (hoje < dataRequisito) {

        mensagemEstagioProbatorio.innerHTML += `
            <p class="mensagem-alerta">
                <strong>Atenção!</strong>
                O tempo mínimo de exercício exigido para
                esta modalidade é de
                <strong>${anosMinimos}
                ${anosMinimos === 1 ? "ano" : "anos"}</strong>.

                Considerando a data de ingresso informada,
                esse requisito será atingido, em princípio, em
                <strong>${formatarDataBR(dataRequisito)}</strong>.

                Esse requisito deverá estar atendido na
                data de protocolo do processo.
            </p>
        `;

    } else {

        mensagemEstagioProbatorio.innerHTML += `
            <p class="mensagem-ok">
                O requisito de tempo mínimo de exercício
                encontra-se cumprido, considerando a data
                de ingresso informada.
            </p>
        `;

    }


    // Verificar o afastamento proporcional dos docentes

    if (cargo === "docente" && hoje >= dataRequisito) {

        verificarAfastamentoProporcional(
            diasExercicio,
            nivel
        );

    }


    mensagemEstagioProbatorio.innerHTML += `
        <p>
            A conferência definitiva será realizada
            pelo setor de Concessões.
        </p>
    `;

}

// ==========================================================
// AFASTAMENTO PROPORCIONAL - DOCENTES
// ==========================================================

function verificarAfastamentoProporcional(
    diasExercicio,
    nivel
) {

    const inicio = converterData(dataInicioAfastamento.value);
    const fim = converterData(dataFimAfastamento.value);

    if (!inicio || !fim || fim < inicio) return;


    const limites = {
        mestrado: 24,
        doutorado: 48,
        posdoutorado: 12
    };

    const limiteMeses = limites[nivel];

    if (!limiteMeses) return;


    // Limite máximo da modalidade

    const dataMaximaModalidade = adicionarDias(
        adicionarMeses(inicio, limiteMeses),
        -1
    );


    // Limite proporcional ao tempo de exercício

    const dataMaximaProporcional = adicionarDias(
        inicio,
        diasExercicio - 1
    );


    // Verificar se existe limitação proporcional

    if (dataMaximaProporcional < dataMaximaModalidade) {

        const duracaoMaxima = calcularDuracaoCalendario(
            inicio,
            dataMaximaProporcional
        );

        mensagemEstagioProbatorio.innerHTML += `
            <p class="mensagem-alerta">
                <strong>Afastamento proporcional:</strong>

                Considerando o tempo de exercício informado
                e a data atual como referência estimada
                do protocolo, o período máximo estimado
                de afastamento é de
                <strong>${duracaoMaxima}</strong>
                (${diasExercicio} dias).

                O afastamento poderá se estender, em princípio,
                até <strong>
                ${formatarDataBR(dataMaximaProporcional)}
                </strong>.

                Quando concedido proporcionalmente ao tempo
                de exercício, não será possível solicitar
                sua prorrogação.
            </p>
        `;


        if (fim > dataMaximaProporcional) {

            mensagemEstagioProbatorio.innerHTML += `
                <p class="mensagem-alerta">
                    <strong>Atenção!</strong>
                    O período solicitado ultrapassa o limite
                    proporcional estimado com base no seu
                    tempo de exercício no IFC.
                </p>
            `;

        }

    }

}

// ==========================================================
// ATUALIZAÇÃO DO TEMPO DE EXERCÍCIO
// ==========================================================

document.getElementById("form-afastamento-integral")
    .addEventListener("change", function (evento) {

        const campo = evento.target;

        if (
            campo.name === "tipo-cargo" ||
            campo.name === "nivel" ||
            campo.id === "data-ifc" ||
            campo.id === "data-inicio" ||
            campo.id === "data-fim"
        ) {

            verificarTempoExercicio();

        }

    });


verificarTempoExercicio();

// ==========================================================
// VALIDAÇÃO GERAL DO REQUERIMENTO
// ==========================================================

const formularioAfastamento = document.getElementById(
    "form-afastamento-integral"
);

const mensagemErrosAfastamento = document.getElementById(
    "mensagem-erros"
);

const botaoEnviarAfastamento = document.getElementById(
    "gerar-link-chefia"
);


function registrarErro(erros, campo, mensagem) {

    erros.push({
        campo: campo,
        mensagem: mensagem
    });

}

function limparErrosFormulario() {

    mensagemErrosAfastamento.innerHTML = "";
    mensagemErrosAfastamento.hidden = true;

    formularioAfastamento
        .querySelectorAll('[aria-invalid="true"]')
        .forEach(function (campo) {

            campo.removeAttribute("aria-invalid");
            campo.classList.remove("campo-invalido");

        });

}

function validarCamposObrigatorios(erros) {

    const camposObrigatorios = formularioAfastamento
        .querySelectorAll("[required]");

    const gruposVerificados = new Set();

    const mensagensGrupos = {

        "tipo-cargo": "Selecione a carreira do servidor.",

        "auxilio-transporte": "Informe se recebe auxílio-transporte.",

        "licenca-anterior": "Informe se usufruiu de licença capacitação nos últimos 2 anos.",

        "afastamento-anterior": "Informe se usufruiu de afastamento integral anteriormente.",

        "licenca-particular": "Informe se usufruiu de licença para tratar de interesses particulares.",

        "nivel": "Selecione o nível da pós-graduação.",

        "declaracao": "Responda à declaração de impossibilidade de conciliação das atividades acadêmicas e laborais."

        };

     const mensagensCampos = {

        "data-inicio": "Informe a data de início do afastamento.",

        "data-fim": "Informe a data de término do afastamento.",

        "inicio-pos": "Informe a data de início previsto ou efetivo da pós-graduação.",

        "justif-servidor": "Apresente a justificativa para a solicitação de afastamento integral."

    };


    camposObrigatorios.forEach(function (campo) {

        if (campo.disabled || campo.readOnly) return;


        // Validar grupos de radio buttons

        if (campo.type === "radio") {

            if (gruposVerificados.has(campo.name)) return;

            gruposVerificados.add(campo.name);

            const grupo = Array.from(
                formularioAfastamento.querySelectorAll(
                    'input[type="radio"]'
                )
            ).filter(function (radio) {

                return radio.name === campo.name &&
                    !radio.disabled;

            });

            const selecionado = grupo.some(function (radio) {

                return radio.checked;

            });

            if (!selecionado) {

                registrarErro(
                     erros,
                     campo,
                     mensagensGrupos[campo.name] ||
                  "Selecione uma das opções obrigatórias."
                );

            }

            return;

        }


        // Validar checkboxes obrigatórios

        if (campo.type === "checkbox") {

            if (!campo.checked) {

                registrarErro(
                    erros,
                    campo,
                    "Assinale o compromisso obrigatório."
                );

            }

            return;

        }


        // Validar os demais campos

        if (!campo.value.trim()) {

            const rotulo = campo.labels?.[0]
                ?.textContent
                .replace(/\*/g, "")
                .trim();

            registrarErro(
                 erros,
                 campo,
                 mensagensCampos[campo.id] ||
                (
                    rotulo
                        ? `Preencha o campo: ${rotulo.replace(/:\s*$/, "")}.`
                        : "Preencha o campo obrigatório."
                )
            );

        }

    });

}

// ==========================================================
// VALIDAÇÃO DOS DADOS CADASTRAIS
// ==========================================================

function validarDadosCadastrais(erros) {

    const campoCpf = document.getElementById("cpf");
    const campoSiape = document.getElementById("matricula");
    const campoEmail = document.getElementById("email");
    const campoEmailChefia = document.getElementById("email-chefia");


    // Validar CPF

    if (campoCpf.value.trim() && !validarCPF(campoCpf.value)) {

        registrarErro(
            erros,
            campoCpf,
            "Informe um CPF válido."
        );

    }


    // Validar matrícula SIAPE

    if (
        campoSiape.value.trim() &&
        !/^\d{7}$/.test(campoSiape.value.trim())
    ) {

        registrarErro(
            erros,
            campoSiape,
            "A matrícula SIAPE deve conter exatamente 7 dígitos."
        );

    }


    // Validar e-mail institucional do servidor

    if (
        campoEmail.value.trim() &&
        !validarEmailInstitucional(campoEmail.value)
    ) {

        registrarErro(
            erros,
            campoEmail,
            "Informe seu e-mail institucional válido (@ifc.edu.br)."
        );

    }


    // Validar e-mail institucional da chefia

    if (
        campoEmailChefia.value.trim() &&
        !validarEmailInstitucional(campoEmailChefia.value)
    ) {

        registrarErro(
            erros,
            campoEmailChefia,
            "Informe o e-mail institucional válido da chefia imediata (@ifc.edu.br)."
        );

    }

    // Verificar se o servidor informou o próprio e-mail
// como e-mail da chefia imediata

if (
    campoEmail.value.trim() &&
    campoEmailChefia.value.trim() &&
    campoEmail.value.trim().toLowerCase() ===
    campoEmailChefia.value.trim().toLowerCase()
) {

    registrarErro(
        erros,
        campoEmailChefia,
        "O e-mail da chefia imediata deve ser diferente do e-mail do servidor requerente."
    );

}

}

// ==========================================================
// VALIDAÇÃO DAS DATAS FUNCIONAIS
// ==========================================================

function validarDatasFuncionais(erros) {

    const campoDataSP = document.getElementById("data-sp");
    const campoIngressoIfc = document.getElementById("data-ifc");

    const dataSP = converterData(campoDataSP.value);
    const dataIfc = converterData(campoIngressoIfc.value);

    const hoje = hojeSemHorario();


    // Validar data de exercício no serviço público

    if (
        campoDataSP.value &&
        (!dataSP || dataSP > hoje)
    ) {

        registrarErro(
            erros,
            campoDataSP,
            "A data de exercício no serviço público deve ser válida e não posterior à data atual."
        );

    }


    // Validar data de ingresso no IFC

    if (
        campoIngressoIfc.value &&
        (!dataIfc || dataIfc > hoje)
    ) {

        registrarErro(
            erros,
            campoIngressoIfc,
            "A data de ingresso no IFC deve ser válida e não posterior à data atual."
        );

    }


    // Verificar a coerência entre as datas

    if (
        dataSP &&
        dataIfc &&
        dataSP <= hoje &&
        dataIfc <= hoje &&
        dataIfc < dataSP
    ) {

        registrarErro(
            erros,
            campoIngressoIfc,
            "A data de ingresso no IFC não pode ser anterior à data de exercício no serviço público."
        );

    }

}

document.getElementById("data-sp").max = obterDataAtual();

// ==========================================================
// VALIDAÇÃO DAS LICENÇAS E AFASTAMENTOS ANTERIORES
// ==========================================================

function validarAfastamentosAnteriores(erros) {

    const hoje = hojeSemHorario();

    const camposAnteriores = [
        {
            id: "data-fim-lc",
            descricao: "término da licença capacitação anterior"
        },
        {
            id: "data-fim-lip",
            descricao: "término da licença para tratar de interesses particulares"
        },
        {
            id: "data-inicio-afast-anterior",
            descricao: "início do afastamento integral anterior"
        },
        {
            id: "data-fim-afast-anterior",
            descricao: "término do afastamento integral anterior"
        }
    ];


    // Validar individualmente as datas informadas

    camposAnteriores.forEach(function (item) {

        const campo = document.getElementById(item.id);

        if (!campo || !campo.value) return;

        const data = converterData(campo.value);

        if (!data || data > hoje) {

            registrarErro(
                erros,
                campo,
                `A data de ${item.descricao} deve ser válida e não posterior à data atual.`
            );

        }

    });


    // Verificar a coerência do período
    // do afastamento integral anterior

    const campoInicio = document.getElementById(
        "data-inicio-afast-anterior"
    );

    const campoFim = document.getElementById(
        "data-fim-afast-anterior"
    );

    if (campoInicio?.value && campoFim?.value) {

        const inicio = converterData(campoInicio.value);
        const fim = converterData(campoFim.value);

        if (
            inicio &&
            fim &&
            inicio <= hoje &&
            fim <= hoje &&
            fim < inicio
        ) {

            registrarErro(
                erros,
                campoFim,
                "A data de término do afastamento integral anterior não pode ser anterior à data de início."
            );

        }

    }

}
// ==========================================================
// VALIDAÇÃO DO PERÍODO DE AFASTAMENTO PRETENDIDO
// ==========================================================

function validarPeriodoAfastamento(erros) {

    const inicio = converterData(dataInicioAfastamento.value);
    const fim = converterData(dataFimAfastamento.value);

    const nivel = obterNivelPosGraduacao();


    // Validar a data de início

    if (dataInicioAfastamento.value && !inicio) {

        registrarErro(
            erros,
            dataInicioAfastamento,
            "Informe uma data de início do afastamento válida."
        );

    }


    // Validar a data de término

    if (dataFimAfastamento.value && !fim) {

        registrarErro(
            erros,
            dataFimAfastamento,
            "Informe uma data de término do afastamento válida."
        );

    }


    // Verificar a antecedência somente se existir
    // uma data de início válida

    if (inicio) {

        const diasAntecedencia = calcularDiasEntreDatas(
            hojeSemHorario(),
            inicio
        );

        if (diasAntecedencia < 20) {

            registrarErro(
                erros,
                dataInicioAfastamento,
                "A solicitação deverá ser encaminhada com antecedência mínima de 20 dias em relação à data de início pretendida do afastamento."
            );

        }

    }


    // Não realizar cálculos com datas inexistentes

    if (!inicio || !fim) return;


    // Verificar a coerência entre as datas

    if (fim < inicio) {

        registrarErro(
            erros,
            dataFimAfastamento,
            "A data de término do afastamento não pode ser anterior à data de início."
        );

        return;

    }


    // Limites máximos por modalidade

    const limites = {
        mestrado: 24,
        doutorado: 48,
        posdoutorado: 12
    };

    const limiteMeses = limites[nivel];

    if (!limiteMeses) return;


    const dataMaxima = adicionarDias(
        adicionarMeses(inicio, limiteMeses),
        -1
    );


    // Verificar o limite máximo

    if (fim > dataMaxima) {

        registrarErro(
            erros,
            dataFimAfastamento,
            `O período solicitado ultrapassa o limite máximo de ${limiteMeses} meses. A data máxima de término é ${formatarDataBR(dataMaxima)}.`
        );

    }

}
// ==========================================================
// VALIDAÇÃO DA DATA DE INÍCIO DA PÓS-GRADUAÇÃO
// ==========================================================

function validarInicioPosGraduacao(erros) {

    const campoInicioPos = document.getElementById("inicio-pos");

    if (!campoInicioPos.value) return;

    const inicioPos = converterData(campoInicioPos.value);

    const inicioAfastamento = converterData(
        dataInicioAfastamento.value
    );

    if (!inicioPos) {

        registrarErro(
            erros,
            campoInicioPos,
            "Informe uma data de início da pós-graduação válida."
        );

        return;

    }

    if (inicioAfastamento && inicioAfastamento < inicioPos) {

        registrarErro(
            erros,
            dataInicioAfastamento,
            "A data de início do afastamento deverá ser igual ou posterior à data de início da pós-graduação."
        );

    }

}

// Data mínima para início do afastamento

dataInicioAfastamento.min = obterDataMinimaAfastamento();

function obterDataMinimaAfastamento() {

    const dataMinima = adicionarDias(
        hojeSemHorario(),
        20
    );

    const ano = dataMinima.getFullYear();

    const mes = String(
        dataMinima.getMonth() + 1
    ).padStart(2, "0");

    const dia = String(
        dataMinima.getDate()
    ).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;

}

// ==========================================================
// VALIDAÇÃO DOS COMPROMISSOS OBRIGATÓRIOS
// ==========================================================

function validarCompromissos(erros) {

    const compromissos = formularioAfastamento
        .querySelectorAll(
            'input[type="checkbox"][name="validacao"]'
        );

    const naoAssinalados = Array.from(compromissos)
        .filter(function (campo) {

            return !campo.disabled && !campo.checked;

        });

    if (naoAssinalados.length > 0) {

        registrarErro(
            erros,
            naoAssinalados[0],
            `Leia e assinale todos os compromissos obrigatórios. Restam ${naoAssinalados.length} de ${compromissos.length} compromissos não assinalados.`
        );

    }

}
// ==========================================================
// DECLARAÇÃO DE IMPOSSIBILIDADE DE CONCILIAÇÃO
// ==========================================================

const declaraSim = document.getElementById("declara-sim");
const declaraNao = document.getElementById("declara-nao");

const mensagemDeclaracao = document.getElementById(
    "mensagemdeclaracao"
);


function atualizarDeclaracao() {

    mensagemDeclaracao.innerHTML = "";

    if (declaraNao.checked) {

        mensagemDeclaracao.innerHTML = `
            <p class="mensagem-erro">
                <strong>Atenção!</strong>

                Nos termos do art. 96-A, caput, da
                Lei nº 8.112/1990, o afastamento integral
                está condicionado à impossibilidade de
                participação no programa de pós-graduação
                simultaneamente ao exercício do cargo
                ou mediante compensação de horário.

                Sendo possível conciliar as atividades
                acadêmicas e laborais, não estará atendido
                esse requisito legal para a concessão
                do afastamento integral.

                Portanto, não será possível prosseguir
                com o envio desta solicitação.
            </p>
        `;

    }

}


declaraSim.addEventListener("change", atualizarDeclaracao);
declaraNao.addEventListener("change", atualizarDeclaracao);

atualizarDeclaracao();

// ==========================================================
// VALIDAÇÃO DA DECLARAÇÃO OBRIGATÓRIA
// ==========================================================

function validarDeclaracao(erros) {

    if (declaraNao.checked) {

        registrarErro(
            erros,
            declaraNao,
            "A declaração apresentada não atende ao requisito previsto no art. 96-A da Lei nº 8.112/1990 para a concessão do afastamento integral."
        );

    }

}
// ==========================================================
// EXIBIÇÃO DOS ERROS DO FORMULÁRIO
// ==========================================================

function exibirErrosFormulario(erros) {

    if (erros.length === 0) return;

    mensagemErrosAfastamento.hidden = false;

    const titulo = document.createElement("p");

    titulo.textContent =
        "Atenção! Corrija as pendências abaixo antes de prosseguir:";

    mensagemErrosAfastamento.appendChild(titulo);

    const lista = document.createElement("ul");

    erros.forEach(function (erro) {

        const item = document.createElement("li");

        item.textContent = erro.mensagem;

        lista.appendChild(item);

        erro.campo.setAttribute("aria-invalid", "true");

        erro.campo.classList.add("campo-invalido");

    });

    mensagemErrosAfastamento.appendChild(lista);


    // Direcionar o servidor ao primeiro campo inválido

    const primeiroCampo = erros[0].campo;

    primeiroCampo.focus();

    primeiroCampo.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}
// ==========================================================
// VALIDAÇÃO COMPLETA DO REQUERIMENTO
// ==========================================================

function formularioEstaValido() {

    limparErrosFormulario();

    const erros = [];


    // Executar todas as validações

    validarCamposObrigatorios(erros);

    validarDadosCadastrais(erros);

    validarDatasFuncionais(erros);

    validarAfastamentosAnteriores(erros);

    validarPeriodoAfastamento(erros);

    validarInicioPosGraduacao(erros);

    validarDeclaracao(erros);

    validarCompromissos(erros);


    // Verificar se existem pendências

    if (erros.length > 0) {

        exibirErrosFormulario(erros);

        return false;

    }

    return true;

}

// ==========================================================
// ENVIO DO REQUERIMENTO DE AFASTAMENTO INTEGRAL
// ==========================================================

let requerimentoRegistrado = null;


botaoEnviarAfastamento.addEventListener(

    "click",

    async function (evento) {

        evento.preventDefault();

        if (

            botaoEnviarAfastamento.disabled ||

            requerimentoRegistrado

        ) {

            return;

        }

        if (!formularioEstaValido()) {

            return;

        }

        botaoEnviarAfastamento.disabled = true;

        botaoEnviarAfastamento.textContent =
            "Registrando e encaminhando requerimento...";


        try {

            const dados =
                coletarDadosRequerimento();

            const registro =
                await registrarRequerimento(dados);

            requerimentoRegistrado =
                registro.afastamentoId;


            if (registro.encaminhamento === "pendente") {

                botaoEnviarAfastamento.textContent =
                    "Solicitação registrada";

                alert(

                    "Seu requerimento foi registrado, " +

                    "mas o encaminhamento dos e-mails está pendente. " +

                    "Não envie uma nova solicitação. " +

                    "Entre em contato com a Gestão de Pessoas " +

                    "para acompanhamento do encaminhamento."

                );

            } else {

                botaoEnviarAfastamento.textContent =
                    "Solicitação enviada";

                alert(

                    "Requerimento registrado e encaminhado " +

                    "com sucesso! Confira seu e-mail institucional."

                );

            }

        } catch (erro) {

            alert(

                "Não foi possível confirmar o registro. " +

                "Antes de enviar novamente, verifique se " +

                "recebeu a confirmação por e-mail."

            );

            botaoEnviarAfastamento.textContent =
                "Verificar antes de reenviar";

            // Evitar novo registro em caso de resposta perdida.
            // A recuperação será tratada na revisão de falhas.

        }

    }

);

// ==========================================================
// COERÊNCIA ENTRE O INÍCIO DO CURSO E DO AFASTAMENTO
// ==========================================================

function verificarInicioPosGraduacao() {

    const mensagemInicioPos = document.getElementById(
        "mensageminiciopos"
    );

    mensagemInicioPos.innerHTML = "";

    const inicioPos = converterData(
        document.getElementById("inicio-pos").value
    );

    const inicioAfastamento = converterData(
        dataInicioAfastamento.value
    );

    if (!inicioPos || !inicioAfastamento) return;

    if (inicioAfastamento < inicioPos) {

        mensagemInicioPos.innerHTML = `
            <p class="mensagem-erro">
                <strong>Atenção!</strong>
                O afastamento integral não poderá iniciar
                antes do início da pós-graduação.

                Considerando a data de início do curso
                informada, o afastamento somente poderá
                iniciar a partir de
                <strong>${formatarDataBR(inicioPos)}</strong>,
                observados os demais requisitos.
            </p>
        `;

    }

}

document.getElementById("inicio-pos")
    .addEventListener("change", verificarInicioPosGraduacao);

dataInicioAfastamento.addEventListener(
    "change",
    verificarInicioPosGraduacao
);

verificarInicioPosGraduacao();

// ==========================================================
// COLETA DOS DADOS DO REQUERIMENTO
// ==========================================================

function coletarDadosRequerimento() {

    const formData = new FormData(formularioAfastamento);

    const dados = Object.fromEntries(formData.entries());


    // Coletar todos os compromissos assinalados

    dados.validacao = formData.getAll("validacao");


    return dados;

}

// ==========================================================
// REGISTRO DO REQUERIMENTO NO BANCO DE DADOS
// ==========================================================

    async function registrarRequerimento(dados) {

        const resposta = await fetch("/api/afastamento", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({ dados })

    });

    const resultado = await resposta.json();

    if (!resposta.ok || !resultado.sucesso) {

        throw new Error(
            resultado.erro ||
            "Não foi possível registrar o requerimento."
        );

    }

    return resultado;

}


