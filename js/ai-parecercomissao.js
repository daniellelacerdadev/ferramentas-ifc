// ==========================================================
// AFASTAMENTO INTEGRAL
// PARECER DA CIS/CPPD
// ==========================================================

const formularioComissao = document.getElementById(
    "form-parecer-comissao"
);

const botaoEnviarComissao = document.getElementById(
    "envio"
);

const tokenRequerimento = obterTokenRequerimento();


// IMPEDE O ENVIO DURANTE OS TESTES INICIAIS

formularioComissao.addEventListener("submit", function (evento) {

    evento.preventDefault();

    if (botaoEnviarComissao.disabled) {

        return;

    }

    const erros = validarParecerComissao();

    const formularioValido = exibirErrosManifestacao(
        formularioComissao,
        "mensagem-erros-comissao",
        erros
    );

    if (!formularioValido) {

        return;

    }

    const dadosParecerComissao =
        coletarDadosParecerComissao();

    console.log(
        "Parecer da comissão - TESTE LOCAL:",
        dadosParecerComissao
    );

    alert("Validação e coleta concluídas com sucesso! Teste local.");

});


// ==========================================================
// IDENTIFICAÇÃO DA COMISSÃO COMPETENTE
// ==========================================================

function identificarComissao(dados) {

    if (dados["tipo-cargo"] === "tae") {

        return "CIS";

    }

    if (dados["tipo-cargo"] === "docente") {

        return "CPPD";

    }

    throw new Error(
        "Não foi possível identificar a comissão competente."
    );

}

// ==========================================================
// PERSONALIZAÇÃO DOS TÍTULOS DA COMISSÃO
// ==========================================================

function atualizarTitulosComissao(nomeComissao) {

    document.title =
        `Parecer da ${nomeComissao} - Afastamento Integral`;

    document.getElementById(
        "titulo-comissao"
    ).textContent = `Parecer da ${nomeComissao}`;

    document.getElementById(
        "legend-comissao"
    ).textContent = `IX – PARECER DA ${nomeComissao}`;

    document.getElementById(
        "rotulo-parecer-comissao"
    ).innerHTML = `
        Parecer da ${nomeComissao}:
        <span class="obrigatorio" aria-hidden="true">*</span>
    `;

}

// ==========================================================
// VALIDAÇÃO DO PARECER DA COMISSÃO
// ==========================================================

function validarParecerComissao() {

    const erros = [];

    const manifestacao = document.querySelector(
        'input[name="parecer-comissao"]:checked'
    )?.value;

    const parecer = document.getElementById(
        "observacao-comissao"
    );

    const representante = document.getElementById(
        "responsavel-comissao"
    );


    // MANIFESTAÇÃO DA COMISSÃO

    if (!["sim", "nao"].includes(manifestacao)) {

        erros.push({
            campo: document.querySelector(
                'input[name="parecer-comissao"]'
            ),
            mensagem: "Informe se a comissão está de acordo ou não com a solicitação."
        });

    }


    // PARECER DA COMISSÃO

    if (!parecer.value.trim()) {

        erros.push({
            campo: parecer,
            mensagem: "Apresente o parecer da comissão."
        });

    }


    // IDENTIFICAÇÃO DO REPRESENTANTE

    if (!representante.value.trim()) {

        erros.push({
            campo: representante,
            mensagem: "Informe o nome do representante da comissão."
        });

    }

    return erros;

}

// ==========================================================
// COLETA DOS DADOS DO PARECER DA COMISSÃO
// ==========================================================

function coletarDadosParecerComissao() {

    return {

        "parecer-comissao":
            document.querySelector(
                'input[name="parecer-comissao"]:checked'
            )?.value || "",

        "observacao-comissao":
            document.getElementById(
                "observacao-comissao"
            ).value.trim(),

        "responsavel-comissao":
            document.getElementById(
                "responsavel-comissao"
            ).value.trim(),

        "data-comissao":
            document.getElementById(
                "data-comissao"
            ).value

    };

}
// ==========================================================
// INICIALIZAÇÃO TEMPORÁRIA DO FORMULÁRIO
// ==========================================================

function iniciarFormularioComissao() {

    protegerCamposAnteriores(".dados-requerente");

    protegerCamposAnteriores(".dados-chefia");

    protegerCamposAnteriores(".dados-direcao");

    botaoEnviarComissao.disabled = true;

    const ambienteLocal = [

        "localhost",
        "127.0.0.1",
        "[::1]"

    ].includes(window.location.hostname);

    if (!ambienteLocal) {

        return;

    }


    // IDENTIFICAÇÃO DA COMISSÃO

    const nomeComissao = identificarComissao(dadosTeste);

    atualizarTitulosComissao(nomeComissao);


    // CARREGAMENTO DO REQUERIMENTO

    preencherDadosRequerente(dadosTeste);


    // CARREGAMENTO DA MANIFESTAÇÃO DA CHEFIA

    preencherManifestacaoAnterior(
        ".dados-chefia",
        manifestacaoChefiaTeste
    );


    // CARREGAMENTO DA MANIFESTAÇÃO DA DIREÇÃO

    preencherManifestacaoAnterior(
        ".dados-direcao",
        manifestacaoDirecaoTeste
    );


    // DATA DO PARECER

    document.getElementById(
        "data-comissao"
    ).value = obterDataAtual();

    botaoEnviarComissao.disabled = false;

}

iniciarFormularioComissao();