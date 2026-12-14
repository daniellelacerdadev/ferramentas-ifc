// ==========================================================
// AFASTAMENTO INTEGRAL
// FUNÇÕES COMPARTILHADAS ENTRE AS INSTÂNCIAS DE MANIFESTAÇÃO
// ==========================================================


// ==========================================================
// OBTENÇÃO DO TOKEN DO REQUERIMENTO
// ==========================================================

function obterTokenRequerimento() {

    const parametros = new URLSearchParams(
        window.location.search
    );

    return parametros.get("token")?.trim() || null;

}


// ==========================================================
// FORMATAÇÃO DA DATA ATUAL
// ==========================================================

function obterDataAtual() {

    const hoje = new Date();

    const ano = hoje.getFullYear();

    const mes = String(
        hoje.getMonth() + 1
    ).padStart(2, "0");

    const dia = String(
        hoje.getDate()
    ).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;

}


// ==========================================================
// PROTEÇÃO DOS CAMPOS DAS ETAPAS ANTERIORES
// ==========================================================

function protegerCamposAnteriores(seletor) {

    const campos = document.querySelectorAll(
        `${seletor} input,
         ${seletor} select,
         ${seletor} textarea`
    );

    campos.forEach(function (campo) {

        if (
            campo.tagName === "SELECT" ||
            campo.type === "radio" ||
            campo.type === "checkbox"
        ) {

            campo.disabled = true;

        } else {

            campo.readOnly = true;

        }

    });

}

// ==========================================================
// PREENCHIMENTO AUTOMÁTICO DOS CAMPOS
// ==========================================================

function preencherCamposFormulario(seletor, dados) {

    const campos = document.querySelectorAll(
        `${seletor} input[name],
         ${seletor} select[name],
         ${seletor} textarea[name]`
    );

    campos.forEach(function (campo) {

        const nomeCampo = campo.name;

        const valor = dados[nomeCampo];

        if (campo.type === "radio") {

            campo.checked = campo.value === valor;

        } else if (campo.type === "checkbox") {

            campo.checked = Array.isArray(valor)
                ? valor.includes(campo.value)
                : campo.value === valor;

        } else {

            campo.value = valor ?? "";

        }

    });

}

// ==========================================================
// CRIAÇÃO DE CAMPOS DINÂMICOS PARA CONSULTA
// ==========================================================

function criarCampoConsulta(
    containerId,
    nomeCampo,
    rotulo,
    tipo = "text"
) {

    const container = document.getElementById(containerId);

    if (!container) {

        return;

    }

    const div = document.createElement("div");

    div.className = "campo";


    const label = document.createElement("label");

    label.htmlFor = nomeCampo;

    label.textContent = rotulo;


    const input = document.createElement("input");

    input.type = tipo;

    input.id = nomeCampo;

    input.name = nomeCampo;

    input.readOnly = true;


    div.appendChild(label);

    div.appendChild(input);

    container.appendChild(div);

}

// ==========================================================
// CAMPOS CONDICIONAIS DO REQUERENTE
// ==========================================================

function criarCamposDinamicosRequerente(dados) {

    const containers = [

        "campo-cargotae",
        "campo-unidadm",
        "dadoslicencapedagio",
        "dadosafastpedagio",
        "dadoslippedagio"

    ];

    containers.forEach(function (id) {

        const container = document.getElementById(id);

        if (container) {

            container.replaceChildren();

        }

    });


    // CARGO DO SERVIDOR TAE

    if (dados["tipo-cargo"] === "tae") {

        criarCampoConsulta(
            "campo-cargotae",
            "cargo",
            "Cargo:"
        );

    }


    // UNIDADE ADMINISTRATIVA DA REITORIA

    if (dados.exercicio === "reitoria") {

        criarCampoConsulta(
            "campo-unidadm",
            "unidadm",
            "Unidade administrativa:"
        );

    }


    // LICENÇA CAPACITAÇÃO ANTERIOR

    if (dados["licenca-anterior"] === "sim") {

        criarCampoConsulta(
            "dadoslicencapedagio",
            "data-fim-lc",
            "Data de término da licença capacitação:",
            "date"
        );

    }


    // AFASTAMENTO INTEGRAL ANTERIOR

    if (dados["afastamento-anterior"] === "sim") {

        criarCampoConsulta(
            "dadosafastpedagio",
            "data-inicio-afast-anterior",
            "Data de início do afastamento anterior:",
            "date"
        );

        criarCampoConsulta(
            "dadosafastpedagio",
            "data-fim-afast-anterior",
            "Data de término do afastamento anterior:",
            "date"
        );

    }


    // LICENÇA PARA TRATAR DE INTERESSES PARTICULARES

    if (dados["licenca-particular"] === "sim") {

        criarCampoConsulta(
            "dadoslippedagio",
            "data-fim-lip",
            "Data de término da licença:",
            "date"
        );

    }

}

// ==========================================================
// DENOMINAÇÕES DAS UNIDADES ADMINISTRATIVAS
// ==========================================================

const nomesUnidadesAdministrativas = {

    gabinete: "Gabinete do Reitor e demais setores vinculados",

    auditoria: "Auditoria Interna",

    corregedoria: "Corregedoria",

    procuradoria: "Procuradoria Federal",

    proad: "Pró-Reitoria de Administração – PROAD",

    proen: "Pró-Reitoria de Ensino – PROEN",

    progeti: "Pró-Reitoria de Governança, Engenharia, Tecnologia e Ingresso – PROGETI",

    propessoas: "Pró-Reitoria de Desenvolvimento, Inclusão, Diversidade e Assistência à Pessoa – PROPessoas",

    proeppi: "Pró-Reitoria de Extensão, Pesquisa, Pós-Graduação e Inovação – PROEPPI"

};
// ==========================================================
// CARREGAMENTO DOS DADOS DO REQUERENTE NO FORMULÁRIO
// ==========================================================

function preencherDadosRequerente(dados) {

    criarCamposDinamicosRequerente(dados);

    const dadosExibicao = {

        ...dados

    };

    if (dados.exercicio === "reitoria") {

        dadosExibicao.unidadm =
            nomesUnidadesAdministrativas[dados.unidadm]
            || "Unidade administrativa não identificada";

    }

    preencherCamposFormulario(
        ".dados-requerente",
        dadosExibicao
    );

    protegerCamposAnteriores(
        ".dados-requerente"
    );

}

// ==========================================================
// EXIBIÇÃO DAS PENDÊNCIAS DE PREENCHIMENTO
// ==========================================================

function exibirErrosManifestacao(
    formulario,
    containerId,
    erros
) {

    const container = document.getElementById(
        containerId
    );


    // LIMPA AS SINALIZAÇÕES ANTERIORES

    formulario.querySelectorAll(
        '[aria-invalid="true"]'
    ).forEach(function (campo) {

        campo.removeAttribute("aria-invalid");

    });

    container.replaceChildren();


    // FORMULÁRIO SEM PENDÊNCIAS

    if (erros.length === 0) {

        container.hidden = true;

        return true;

    }


    // TÍTULO DA MENSAGEM

    const titulo = document.createElement("p");

    const destaque = document.createElement("strong");

    destaque.textContent =
        "Para concluir o envio, verifique:";

    titulo.appendChild(destaque);

    container.appendChild(titulo);


    // LISTA DE PENDÊNCIAS

    const lista = document.createElement("ul");

    erros.forEach(function (erro) {

        const item = document.createElement("li");

        item.textContent = erro.mensagem;

        lista.appendChild(item);

        if (erro.campo) {

            erro.campo.setAttribute(
                "aria-invalid",
                "true"
            );

        }

    });

    container.appendChild(lista);

    container.hidden = false;


    // DIRECIONA O FOCO AO PRIMEIRO CAMPO INVÁLIDO

    erros[0].campo?.focus();

    return false;

}

// ==========================================================
// CARREGAMENTO DAS MANIFESTAÇÕES ANTERIORES
// ==========================================================

function preencherManifestacaoAnterior(seletor, dados) {

    preencherCamposFormulario(
        seletor,
        dados
    );

    protegerCamposAnteriores(
        seletor
    );

}

// ==========================================================
// OBRIGATORIEDADE CONDICIONAL DA JUSTIFICATIVA
// ==========================================================

function atualizarObrigatoriedadeJustificativa(
    nomeManifestacao,
    idObservacao,
    idRotulo,
    textoOpcional
) {

    const manifestacao = document.querySelector(
        `input[name="${nomeManifestacao}"]:checked`
    )?.value;

    const observacao = document.getElementById(
        idObservacao
    );

    const rotulo = document.getElementById(
        idRotulo
    );

    const desfavoravel = manifestacao === "nao";

    observacao.required = desfavoravel;

    if (desfavoravel) {

        rotulo.innerHTML = `
            Justificativa da manifestação desfavorável:
            <span class="obrigatorio" aria-hidden="true">*</span>
        `;

    } else {

        rotulo.textContent = textoOpcional;

    }

}

// ==========================================================
// CONSULTA DOS DADOS DO REQUERIMENTO NO BACK-END
// ==========================================================

async function carregarRequerimentoManifestacao(etapaEsperada) {

        const formulario = document.querySelector("form");

    if (!formulario) {

        throw new Error("Formulário não encontrado.");

    }

    await verificarAcessoAfastamento(formulario);

    const token = obterTokenRequerimento();

    if (!token) {

        throw new Error(
            "Link de manifestação inválido."
        );

    }

    const parametros = new URLSearchParams({
        token: token
    });

    const resposta = await fetch(

    `/api/afastamento-manifestacao?${parametros}`,

    {
        method: "GET",

        headers: obterCabecalhoSessaoAfastamento(),

        cache: "no-store"
    }

);

    const resultado = await resposta.json();

    if (!resposta.ok || !resultado.sucesso) {

        throw new Error(
            resultado.erro ||
            "Não foi possível carregar o requerimento."
        );

    }

    // Verificar se o link corresponde ao formulário acessado

    if (resultado.etapa !== etapaEsperada) {

        throw new Error(
            "Este link não corresponde a esta etapa de manifestação."
        );

    }

    formulario.hidden = false;
    return resultado;

}

// ==========================================================
// REGISTRO DA MANIFESTAÇÃO NO BACK-END
// ==========================================================

async function enviarManifestacaoAfastamento(dados) {

    const token = obterTokenRequerimento();

    if (!token) {

        throw new Error(
            "Link de manifestação inválido."
        );

    }

    const resposta = await fetch(
        "/api/afastamento-manifestacao",
        {

            method: "POST",

            headers: {

                "Content-Type": "application/json",

                ...obterCabecalhoSessaoAfastamento()

            },

            body: JSON.stringify({
                token,
                dados
            })

        }
    );

    const resultado = await resposta.json();

    if (!resposta.ok || !resultado.sucesso) {

        throw new Error(
            resultado.erro ||
            "Não foi possível registrar a manifestação."
        );

    }

    return resultado;

}