
// ==========================================================
// EVENTO DE ENVIO DO TERMO
// ==========================================================

formularioTermo.addEventListener("submit", async function (evento) {

    evento.preventDefault();

    if (botaoEnviarTermo.disabled) {

        return;

    }

    const erros = validarTermoCompromisso();

    const formularioValido = exibirErrosManifestacao(
        formularioTermo,
        "mensagem-erros",
        erros
    );

    if (!formularioValido) {

        return;

    }

    const dadosTermo = coletarDadosTermo();

    const textoOriginal = botaoEnviarTermo.textContent;

    botaoEnviarTermo.disabled = true;

    botaoEnviarTermo.textContent = "Gerando PDF...";

    try {

        const resultado = await gerarPDFTermoCompromisso(

            dadosTeste,

            dadosTermo

        );

        const link = document.createElement("a");

        link.href =
            `data:application/pdf;base64,${resultado.pdfBase64}`;

        link.download = resultado.nomeArquivo;

        document.body.appendChild(link);

        link.click();

        link.remove();

        alert("PDF do Termo de Compromisso gerado com sucesso!");

    } catch (erro) {

        console.error(
            "Erro ao gerar o Termo de Compromisso:",
            erro
        );

        alert(
            "Não foi possível gerar o PDF do Termo de Compromisso."
        );

    } finally {

        botaoEnviarTermo.disabled = false;

        botaoEnviarTermo.textContent = textoOriginal;

    }

});


// ==========================================================
// PREENCHIMENTO DOS DADOS DO SERVIDOR
// ==========================================================

function preencherDadosTermo(dados) {

    const dadosExibicao = {

        ...dados,

        "tipo-cargo":
            dados["tipo-cargo"] === "docente"
                ? "Professor EBTT"
                : dados.cargo || "",

        "lotacao":
            nomesUnidadesTermo[dados.lotacao] || "",

        "exercicio":
            nomesUnidadesTermo[dados.exercicio] || "",

        "nivel":
            nomesNiveisTermo[dados.nivel] || ""

    };

    preencherCamposFormulario(
        ".dados-termo",
        dadosExibicao
    );

    protegerCamposAnteriores(
        ".dados-termo"
    );

}


// ==========================================================
// INICIALIZAÇÃO TEMPORÁRIA DO FORMULÁRIO
// ==========================================================

function iniciarFormularioTermo() {

    const ambienteLocal = [

        "localhost",
        "127.0.0.1"

    ].includes(window.location.hostname);

    if (!ambienteLocal) {

        document.getElementById(
            "mensagem-sucesso"
        ).textContent =
            "O formulário ainda não está disponível para preenchimento.";

        return;

    }

    try {

        const dados = {

            ...dadosTeste

        };

        gerarSecoesFormularioTermo();
        configurarCompromissosPorCarreira(
            dados["tipo-cargo"]
        );

        preencherDadosTermo(dados);

        atualizarProgressoTermo();

      botaoEnviarTermo.disabled = false;

    } catch (erro) {

        console.error(
            "Erro ao carregar o Termo de Compromisso:",
            erro
        );

        document.getElementById(
            "mensagem-sucesso"
        ).textContent =
            "Não foi possível carregar o Termo de Compromisso.";

    }

}

iniciarFormularioTermo();