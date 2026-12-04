// ==========================================================
// AFASTAMENTO INTEGRAL
// TERMO DE COMPROMISSO INDEPENDENTE - MANUAL DO SERVIDOR
// ==========================================================

const campoCargoTermo = document.getElementById("cargo");

const radiosCarreiraTermo = formularioTermo.querySelectorAll(
    'input[name="tipo-cargo"]'
);


// ==========================================================
// CONFIGURAÇÃO DO FORMULÁRIO POR CARREIRA
// ==========================================================

function atualizarCarreiraTermoManual(tipoCargo) {

    if (tipoCargo === "docente") {

        campoCargoTermo.value = "Professor EBTT";
        campoCargoTermo.readOnly = true;

    } else if (tipoCargo === "tae") {

        campoCargoTermo.value = "";
        campoCargoTermo.readOnly = false;

    } else {

        return;

    }

    gerarSecoesFormularioTermo();

    configurarCompromissosPorCarreira(tipoCargo);

}

// ==========================================================
// MONITORAMENTO DA SELEÇÃO DA CARREIRA
// ==========================================================

radiosCarreiraTermo.forEach(function (radio) {

    radio.addEventListener("change", function () {

        if (radio.checked) {

            atualizarCarreiraTermoManual(radio.value);

        }

    });

});

// ==========================================================
// MÁSCARAS DOS DADOS CADASTRAIS
// ==========================================================

const campoCpfTermo = document.getElementById("cpf");

const campoSiapeTermo = document.getElementById("matricula");


campoCpfTermo.addEventListener("input", function () {

    let cpf = campoCpfTermo.value
        .replace(/\D/g, "")
        .slice(0, 11);

    cpf = cpf.replace(/(\d{3})(\d)/, "$1.$2");

    cpf = cpf.replace(/(\d{3})(\d)/, "$1.$2");

    cpf = cpf.replace(/(\d{3})(\d{1,2})$/, "$1-$2");

    campoCpfTermo.value = cpf;

});


campoSiapeTermo.addEventListener("input", function () {

    campoSiapeTermo.value = campoSiapeTermo.value
        .replace(/\D/g, "")
        .slice(0, 7);

});

// ==========================================================
// VALIDAÇÃO DO CPF
// ==========================================================

function validarCpfTermo(cpf) {

    cpf = cpf.replace(/\D/g, "");

    if (cpf.length !== 11) {

        return false;

    }

    if (/^(\d)\1{10}$/.test(cpf)) {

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
// VALIDAÇÃO DOS DADOS CADASTRAIS
// ==========================================================

function validarDadosCadastraisTermoManual() {

    const erros = [];

    const camposObrigatorios = [

        ["nome", "Informe o nome do servidor."],

        ["cargo", "Informe o cargo do servidor."],

        ["matricula", "Informe a matrícula SIAPE."],

        ["cpf", "Informe o CPF do servidor."],

        ["data-ifc", "Informe a data de ingresso no IFC."],

        ["lotacao", "Selecione a unidade de lotação."],

        ["exercicio", "Selecione a unidade de exercício."],

        ["data-inicio", "Informe a data de início do afastamento."],

        ["data-fim", "Informe a data de término do afastamento."],

        ["nome-pos", "Informe o nome do programa de pós-graduação."],

        ["instituicao", "Informe a instituição de ensino."],

        ["local", "Informe o local de realização do programa."]

    ];


    camposObrigatorios.forEach(function ([id, mensagem]) {

        const campo = document.getElementById(id);

        if (!campo.value.trim()) {

            erros.push({

                campo: campo,

                mensagem: mensagem

            });

        }

    });


    // Carreira do servidor

    const carreira = formularioTermo.querySelector(
        'input[name="tipo-cargo"]:checked'
    );

    if (!carreira) {

        erros.push({

            campo: document.getElementById("cargo-docente"),

            mensagem: "Selecione a carreira do servidor."

        });

    }


    // Nível da pós-graduação

    const nivel = formularioTermo.querySelector(
        'input[name="nivel"]:checked'
    );

    if (!nivel) {

        erros.push({

            campo: document.getElementById("nivel-mestrado"),

            mensagem: "Selecione o nível da pós-graduação."

        });

    }


    // Validação da matrícula SIAPE

    if (

        campoSiapeTermo.value.trim() &&

        !/^\d{7}$/.test(campoSiapeTermo.value)

    ) {

        erros.push({

            campo: campoSiapeTermo,

            mensagem: "A matrícula SIAPE deve conter 7 dígitos."

        });

    }


    // Validação do CPF

    if (

        campoCpfTermo.value.trim() &&

        !validarCpfTermo(campoCpfTermo.value)

    ) {

        erros.push({

            campo: campoCpfTermo,

            mensagem: "Informe um CPF válido."

        });

    }

    return erros;

}

// ==========================================================
// DATAS E PERÍODO DO AFASTAMENTO
// ==========================================================

const campoDataIfcTermo = document.getElementById("data-ifc");

const campoDataInicioTermo = document.getElementById("data-inicio");

const campoDataFimTermo = document.getElementById("data-fim");

const campoPeriodoTermo = document.getElementById("periodo");

// ==========================================================
// CONVERSÃO DAS DATAS
// ==========================================================

function converterDataTermo(valor) {

    if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) {

        return null;

    }

    const data = new Date(`${valor}T00:00:00Z`);

    if (

        Number.isNaN(data.getTime()) ||

        data.toISOString().slice(0, 10) !== valor

    ) {

        return null;

    }

    return data;

}

// ==========================================================
// CÁLCULO DA DURAÇÃO DO AFASTAMENTO
// ==========================================================

function calcularPeriodoTermoManual() {

    campoPeriodoTermo.value = "";

    const inicio = converterDataTermo(
        campoDataInicioTermo.value
    );

    const fim = converterDataTermo(
        campoDataFimTermo.value
    );

    if (!inicio || !fim || fim < inicio) {

        return;

    }

    const milissegundosPorDia = 24 * 60 * 60 * 1000;

    const totalDias =

        Math.round(
            (fim - inicio) / milissegundosPorDia
        ) + 1;

    campoPeriodoTermo.value = totalDias;

}

// ==========================================================
// MONITORAMENTO DAS DATAS DO AFASTAMENTO
// ==========================================================

[
    campoDataInicioTermo,
    campoDataFimTermo

].forEach(function (campo) {

    campo.addEventListener(
        "input",
        calcularPeriodoTermoManual
    );

});

// ==========================================================
// VALIDAÇÃO CRONOLÓGICA DAS DATAS
// ==========================================================

function validarDatasTermoManual() {

    const erros = [];

    const ingresso = converterDataTermo(
        campoDataIfcTermo.value
    );

    const inicio = converterDataTermo(
        campoDataInicioTermo.value
    );

    const fim = converterDataTermo(
        campoDataFimTermo.value
    );

    const agora = new Date();

    const hoje = new Date(Date.UTC(

        agora.getFullYear(),

        agora.getMonth(),

        agora.getDate()

    ));


    // Verificar a validade das datas preenchidas

    [

        [campoDataIfcTermo, ingresso],

        [campoDataInicioTermo, inicio],

        [campoDataFimTermo, fim]

    ].forEach(function ([campo, data]) {

        if (campo.value && !data) {

            erros.push({

                campo: campo,

                mensagem: "Informe uma data válida."

            });

        }

    });


    // Ingresso no IFC não pode ser futuro

    if (ingresso && ingresso > hoje) {

        erros.push({

            campo: campoDataIfcTermo,

            mensagem:
                "A data de ingresso no IFC não pode ser futura."

        });

    }


    // Afastamento anterior ao ingresso no IFC

    if (ingresso && inicio && inicio < ingresso) {

        erros.push({

            campo: campoDataInicioTermo,

            mensagem:
                "A data de início do afastamento não pode ser anterior ao ingresso no IFC."

        });

    }


    // Término anterior ao início

    if (inicio && fim && fim < inicio) {

        erros.push({

            campo: campoDataFimTermo,

            mensagem:
                "A data de término do afastamento não pode ser anterior à data de início."

        });

    }

    return erros;

}

// ==========================================================
// COLETA DOS DADOS DO SERVIDOR
// ==========================================================

function coletarDadosServidorTermoManual() {

    const formData = new FormData(formularioTermo);

    const dados = Object.fromEntries(formData.entries());

    // Remover os compromissos desta coleta,
    // pois serão tratados pela função compartilhada

    delete dados.compromissos;

    delete dados["aceite-final"];

    // Remover espaços desnecessários

    Object.keys(dados).forEach(function (chave) {

        if (typeof dados[chave] === "string") {

            dados[chave] = dados[chave].trim();

        }

    });

    return dados;

}

// ==========================================================
// VALIDAÇÃO COMPLETA DO TERMO INDEPENDENTE
// ==========================================================

function validarTermoManual() {

    calcularPeriodoTermoManual();

    const erros = [

        ...validarDadosCadastraisTermoManual(),

        ...validarDatasTermoManual()

    ];

    const carreiraSelecionada = formularioTermo.querySelector(
        'input[name="tipo-cargo"]:checked'
    );

    if (carreiraSelecionada) {

        erros.push(
            ...validarTermoCompromisso()
        );

    }

    return exibirErrosManifestacao(

        formularioTermo,

        "mensagem-erros",

        erros

    );
    
  }
    // ==========================================================
// GERAÇÃO E DOWNLOAD DO PDF
// ==========================================================

formularioTermo.addEventListener("submit", async function (evento) {

    evento.preventDefault();

    if (botaoEnviarTermo.disabled) {

        return;

    }

    if (!validarTermoManual()) {

        return;

    }

    const dados = coletarDadosServidorTermoManual();

    const dadosTermo = coletarDadosTermo();

    const textoOriginal = botaoEnviarTermo.textContent;

    botaoEnviarTermo.disabled = true;

    botaoEnviarTermo.textContent = "Gerando PDF...";

    try {

        const resultado = await gerarPDFTermoCompromisso(

            dados,

            dadosTermo

        );

        const link = document.createElement("a");

        link.href =
            `data:application/pdf;base64,${resultado.pdfBase64}`;

        link.download = resultado.nomeArquivo;

        document.body.appendChild(link);

        link.click();

        link.remove();

        alert(
            "PDF do Termo de Compromisso gerado com sucesso!"
        );

    } catch (erro) {

        console.error(
            "Não foi possível gerar o PDF do Termo de Compromisso."
        );

        alert(
            "Não foi possível gerar o PDF do Termo de Compromisso. Tente novamente."
        );

    } finally {

        botaoEnviarTermo.disabled = false;

        botaoEnviarTermo.textContent = textoOriginal;

    }

});
// ==========================================================
// INICIALIZAÇÃO DO TERMO INDEPENDENTE
// ==========================================================

function iniciarFormularioTermoManual() {

    campoCargoTermo.readOnly = true;

    const carreiraSelecionada = formularioTermo.querySelector(
        'input[name="tipo-cargo"]:checked'
    );

    if (carreiraSelecionada) {

        atualizarCarreiraTermoManual(
            carreiraSelecionada.value
        );

    } else {

        campoCargoTermo.value = "";

        textoProgresso.textContent =
            "Selecione sua carreira para visualizar os compromissos.";

        barraProgresso.value = 0;

    }

    calcularPeriodoTermoManual();

    botaoEnviarTermo.disabled = false;

}

iniciarFormularioTermoManual();