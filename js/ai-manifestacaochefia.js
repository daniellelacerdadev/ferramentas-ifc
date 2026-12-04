// ==========================================================
// AFASTAMENTO INTEGRAL
// MANIFESTAÇÃO DA CHEFIA IMEDIATA
// ==========================================================

const formularioChefia = document.getElementById(
    "form-manifestacao-chefia"
);

const botaoEnviarChefia = document.getElementById(
    "envio"
);

const tokenRequerimento = obterTokenRequerimento();


formularioChefia.addEventListener("submit", function (evento) {

    evento.preventDefault();

    const erros = validarManifestacaoChefia();

    const formularioValido = exibirErrosManifestacao(
        formularioChefia,
        "mensagem-erros-chefia",
        erros
    );

    if (!formularioValido) {

        return;

    }

    const dadosManifestacaoChefia =
    coletarDadosManifestacaoChefia();

console.log(
    "Manifestação da chefia - TESTE LOCAL:",
    dadosManifestacaoChefia
);

alert("Validação e coleta concluídas com sucesso! Teste local.");

});




// ==========================================================
// OBRIGATORIEDADE DA JUSTIFICATIVA DA MANIFESTAÇÃO
// ==========================================================

function atualizarObrigatoriedadeJustificativaChefia() {

    atualizarObrigatoriedadeJustificativa(
        "manifestacao",
        "observacao-chefia",
        "rotulo-observacao-chefia",
        "Observações ou justificativa da manifestação da chefia (opcional):"
    );

}

// ==========================================================
// MONITORAMENTO DA MANIFESTAÇÃO DA CHEFIA
// ==========================================================

document.querySelectorAll(
    'input[name="manifestacao"]'
).forEach(function (campo) {

    campo.addEventListener(
        "change",
        atualizarObrigatoriedadeJustificativaChefia
    );

});

// ==========================================================
// VALIDAÇÃO DOS CAMPOS DA MANIFESTAÇÃO DA CHEFIA
// ==========================================================

function validarManifestacaoChefia() {

    const erros = [];

    const interesse = document.getElementById(
        "interesse-institucional"
    );

    const redistribuicao = document.getElementById(
        "redistribuicao-tarefas"
    );

    const manifestacao = document.querySelector(
        'input[name="manifestacao"]:checked'
    )?.value;

    const observacao = document.getElementById(
        "observacao-chefia"
    );

    const nomeChefia = document.getElementById(
        "chefia-manifestacao"
    );


    // INTERESSE INSTITUCIONAL

    if (!interesse.value.trim()) {

        erros.push({
            campo: interesse,
            mensagem: "Descreva o interesse do afastamento para a instituição."
        });

    }


    // REDISTRIBUIÇÃO DAS TAREFAS

    if (!redistribuicao.value.trim()) {

        erros.push({
            campo: redistribuicao,
            mensagem: "Descreva as atividades desempenhadas pelo requerente e como serão redistribuídas."
        });

    }


    // MANIFESTAÇÃO DA CHEFIA

    if (!["sim", "nao"].includes(manifestacao)) {

        erros.push({
            campo: document.getElementById("deacordo"),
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


    // IDENTIFICAÇÃO DA CHEFIA

    if (!nomeChefia.value.trim()) {

        erros.push({
            campo: nomeChefia,
            mensagem: "Informe o nome da chefia responsável pela manifestação."
        });

    }

    return erros;

}

// ==========================================================
// COLETA DOS DADOS DA MANIFESTAÇÃO DA CHEFIA
// ==========================================================

function coletarDadosManifestacaoChefia() {

    return {

        "interesse-institucional":
            document.getElementById(
                "interesse-institucional"
            ).value.trim(),

        "redistribuicao-tarefas":
            document.getElementById(
                "redistribuicao-tarefas"
            ).value.trim(),

        "manifestacao":
            document.querySelector(
                'input[name="manifestacao"]:checked'
            )?.value || "",

        "observacao-chefia":
            document.getElementById(
                "observacao-chefia"
            ).value.trim(),

        "chefia-manifestacao":
            document.getElementById(
                "chefia-manifestacao"
            ).value.trim(),

        "data-manifestacao-chefia":
            document.getElementById(
                "data-manifestacao-chefia"
            ).value

    };

}
// ==========================================================
// INICIALIZAÇÃO TEMPORÁRIA DO FORMULÁRIO
// ==========================================================

function iniciarFormularioChefia() {

    protegerCamposAnteriores(".dados-requerente");

    botaoEnviarChefia.disabled = true;

    const ambienteLocal = [

        "localhost",
        "127.0.0.1",
        "[::1]"

    ].includes(window.location.hostname);

    if (!ambienteLocal) {

        return;

    }

    preencherDadosRequerente(dadosTeste);

    document.getElementById(
        "data-manifestacao-chefia"
    ).value = obterDataAtual();

    botaoEnviarChefia.disabled = false;

}

iniciarFormularioChefia();

atualizarObrigatoriedadeJustificativaChefia();