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


// ==========================================================
// ENVIO DA MANIFESTAÇÃO DA SEGUNDA INSTÂNCIA
// ==========================================================

formularioDirecao.addEventListener(
    "submit",
    async function (evento) {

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

        const dados =
            coletarDadosManifestacaoDirecao();

        const textoOriginal =
            botaoEnviarDirecao.textContent;

        botaoEnviarDirecao.disabled = true;

        botaoEnviarDirecao.textContent =
            "Registrando manifestação...";

        try {

            await enviarManifestacaoAfastamento(dados);

            protegerCamposAnteriores(
                "#form-manifestacao-2instancia"
            );

            botaoEnviarDirecao.textContent =
                "Manifestação registrada";

            alert(
                "Manifestação registrada com sucesso!"
            );

        } catch (erro) {

            alert(erro.message);

            botaoEnviarDirecao.disabled = false;

            botaoEnviarDirecao.textContent =
                textoOriginal;

        }

    }
);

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
// INICIALIZAÇÃO DO FORMULÁRIO DA SEGUNDA INSTÂNCIA
// ==========================================================

async function iniciarFormularioDirecao() {

    protegerCamposAnteriores(".dados-requerente");

    protegerCamposAnteriores(".dados-chefia");

    botaoEnviarDirecao.disabled = true;

    try {

        const resultado =
            await carregarRequerimentoManifestacao("direcao");

        // Carregar os dados do requerente

        preencherDadosRequerente(resultado.dados);

        // Carregar a manifestação da chefia imediata

        preencherManifestacaoAnterior(
            ".dados-chefia",
            resultado.manifestacoes.chefia
        );

        // Preencher a data da manifestação

        document.getElementById(
            "data-2instancia"
        ).value = obterDataAtual();

        // Liberar o envio

        botaoEnviarDirecao.disabled = false;

    } catch (erro) {

        alert(erro.message);

    }

}

iniciarFormularioDirecao();

atualizarObrigatoriedadeJustificativaDirecao();