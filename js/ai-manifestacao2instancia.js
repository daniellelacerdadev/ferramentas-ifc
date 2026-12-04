// ==========================================================
// AFASTAMENTO INTEGRAL
// MANIFESTAÇÃO DA DIREÇÃO GERAL OU PRÓ-REITORIA
// ==========================================================

const formularioDirecao = document.getElementById(
    "form-manifestacao-2instancia"
);

const botaoEnviarDirecao = document.getElementById(
    "envio"
);

const tokenRequerimento = obterTokenRequerimento();


// IMPEDE O ENVIO DURANTE OS TESTES INICIAIS

formularioDirecao.addEventListener("submit", function (evento) {

    evento.preventDefault();

    if (botaoEnviarDirecao.disabled) {

        return;

    }

    const erros = validarManifestacaoDirecao();

    const formularioValido = exibirErrosManifestacao(
        formularioDirecao,
        "mensagem-erros-2instancia",
        erros
    );

    if (!formularioValido) {

        return;

    }

    const dadosManifestacaoDirecao =
        coletarDadosManifestacaoDirecao();

    console.log(
        "Manifestação da Direção - TESTE LOCAL:",
        dadosManifestacaoDirecao
    );

    alert("Validação e coleta concluídas com sucesso! Teste local.");

});

// ==========================================================
// OBRIGATORIEDADE DA JUSTIFICATIVA DA DIREÇÃO
// ==========================================================

function atualizarObrigatoriedadeJustificativaDirecao() {

    atualizarObrigatoriedadeJustificativa(
        "manifestacao-2instancia",
        "observacao-2instancia",
        "rotulo-observacao-2instancia",
        "Observações ou justificativa da manifestação da Direção Geral ou Pró-Reitoria (opcional):"
    );

}


// ==========================================================
// MONITORAMENTO DA MANIFESTAÇÃO DA DIREÇÃO
// ==========================================================

document.querySelectorAll(
    'input[name="manifestacao-2instancia"]'
).forEach(function (campo) {

    campo.addEventListener(
        "change",
        atualizarObrigatoriedadeJustificativaDirecao
    );

});

// ==========================================================
// VALIDAÇÃO DA MANIFESTAÇÃO DA DIREÇÃO
// ==========================================================

function validarManifestacaoDirecao() {

    const erros = [];

    const manifestacao = document.querySelector(
        'input[name="manifestacao-2instancia"]:checked'
    )?.value;

    const observacao = document.getElementById(
        "observacao-2instancia"
    );

    const nomeDirecao = document.getElementById(
        "2instancia-manifestacao"
    );


    // MANIFESTAÇÃO DA DIREÇÃO

    if (!["sim", "nao"].includes(manifestacao)) {

        erros.push({
            campo: document.getElementById(
                "deacordo-2instancia"
            ),
            mensagem: "Informe se está de acordo ou não com a solicitação."
        });

    }


    // JUSTIFICATIVA DA MANIFESTAÇÃO DESFAVORÁVEL

    if (
        manifestacao === "nao" &&
        !observacao.value.trim()
    ) {

        erros.push({
            campo: observacao,
            mensagem: "Apresente a justificativa da manifestação desfavorável."
        });

    }


    // IDENTIFICAÇÃO DO RESPONSÁVEL

    if (!nomeDirecao.value.trim()) {

        erros.push({
            campo: nomeDirecao,
            mensagem: "Informe o nome do(a) responsável pela manifestação da segunda instância."
        });

    }

    return erros;

}

// ==========================================================
// COLETA DOS DADOS DA MANIFESTAÇÃO DA DIREÇÃO
// ==========================================================

function coletarDadosManifestacaoDirecao() {

    return {

        "manifestacao-2instancia":
            document.querySelector(
                'input[name="manifestacao-2instancia"]:checked'
            )?.value || "",

        "observacao-2instancia":
            document.getElementById(
                "observacao-2instancia"
            ).value.trim(),

        "2instancia-manifestacao":
            document.getElementById(
                "2instancia-manifestacao"
            ).value.trim(),

        "data-2instancia":
            document.getElementById(
                "data-2instancia"
            ).value

    };

}
// ==========================================================
// INICIALIZAÇÃO TEMPORÁRIA DO FORMULÁRIO
// ==========================================================

function iniciarFormularioDirecao() {

    protegerCamposAnteriores(".dados-requerente");

    protegerCamposAnteriores(".dados-chefia");

    botaoEnviarDirecao.disabled = true;

    const ambienteLocal = [

        "localhost",
        "127.0.0.1",
        "[::1]"

    ].includes(window.location.hostname);

    if (!ambienteLocal) {

        return;

    }


    // CARREGAMENTO DO REQUERIMENTO

    preencherDadosRequerente(dadosTeste);


    // CARREGAMENTO DA MANIFESTAÇÃO DA CHEFIA

    preencherManifestacaoAnterior(
        ".dados-chefia",
        manifestacaoChefiaTeste
    );


    // DATA DA MANIFESTAÇÃO DA DIREÇÃO

    document.getElementById(
        "data-2instancia"
    ).value = obterDataAtual();

    botaoEnviarDirecao.disabled = false;

}

iniciarFormularioDirecao();

atualizarObrigatoriedadeJustificativaDirecao();