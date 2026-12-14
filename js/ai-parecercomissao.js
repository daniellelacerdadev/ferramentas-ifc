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


// ==========================================================
// ENVIO DO PARECER DA CIS/CPPD
// ==========================================================

formularioComissao.addEventListener(
    "submit",
    async function (evento) {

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

        const dados =
            coletarDadosParecerComissao();

        const textoOriginal =
            botaoEnviarComissao.textContent;

        botaoEnviarComissao.disabled = true;

        botaoEnviarComissao.textContent =
            "Registrando parecer...";

        try {

            await enviarManifestacaoAfastamento(dados);

            protegerCamposAnteriores(
                "#form-parecer-comissao"
            );

            botaoEnviarComissao.textContent =
                "Parecer registrado";

            alert(
                "Parecer registrado com sucesso!"
            );

        } catch (erro) {

            alert(erro.message);

            botaoEnviarComissao.disabled = false;

            botaoEnviarComissao.textContent =
                textoOriginal;

        }

    }
);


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
// INICIALIZAÇÃO DO FORMULÁRIO DA CIS/CPPD
// ==========================================================

async function iniciarFormularioComissao() {

    protegerCamposAnteriores(".dados-requerente");

    protegerCamposAnteriores(".dados-chefia");

    protegerCamposAnteriores(".dados-direcao");

    botaoEnviarComissao.disabled = true;

    try {

        const resultado =
            await carregarRequerimentoManifestacao("comissao");

        // Identificar a comissão competente

        const nomeComissao =
            identificarComissao(resultado.dados);

        atualizarTitulosComissao(nomeComissao);

        // Carregar os dados do requerente

        preencherDadosRequerente(resultado.dados);

        // Carregar a manifestação da chefia

        preencherManifestacaoAnterior(
            ".dados-chefia",
            resultado.manifestacoes.chefia
        );

        // Carregar a manifestação da segunda instância

        preencherManifestacaoAnterior(
            ".dados-direcao",
            resultado.manifestacoes.direcao
        );

        // Preencher a data do parecer

        document.getElementById(
            "data-comissao"
        ).value = obterDataAtual();

        // Liberar o envio

        botaoEnviarComissao.disabled = false;

    } catch (erro) {

        alert(erro.message);

    }

}

iniciarFormularioComissao();