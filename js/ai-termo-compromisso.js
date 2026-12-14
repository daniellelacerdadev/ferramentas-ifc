// ==========================================================
// DADOS DO REQUERENTE RECUPERADOS DO BACK-END
// ==========================================================

let dadosRequerenteTermo = null;


// ==========================================================
// CONSULTA DOS DADOS DO TERMO
// ==========================================================

async function carregarDadosTermo() {

    const token = obterTokenRequerimento();

    if (!token) {

        throw new Error(
            "Link do Termo de Compromisso inválido."
        );

    }

    const parametros = new URLSearchParams({
        token: token
    });

    const resposta = await fetch(
        `/api/afastamento-termo?${parametros}`,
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
            "Não foi possível carregar o Termo."
        );

    }

    return resultado.dados;

}

// ==========================================================
// REGISTRO DO TERMO NO BACK-END
// ==========================================================

async function registrarTermoCompromisso(dados) {

    const token = obterTokenRequerimento();

    if (!token) {

        throw new Error(
            "Link do Termo de Compromisso inválido."
        );

    }

    const resposta = await fetch(
        "/api/afastamento-termo",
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

            "Não foi possível registrar o Termo."

        );

    }

    return resultado;

}
// ==========================================================
// EVENTO DE ENVIO DO TERMO
// ==========================================================

// ==========================================================
// ENVIO DO TERMO DE COMPROMISSO
// ==========================================================

let termoRegistrado = false;

let documentoTermo = null;


formularioTermo.addEventListener(
    "submit",
    async function (evento) {

        evento.preventDefault();

        if (botaoEnviarTermo.disabled) {

            return;

        }

        const textoOriginal =
            botaoEnviarTermo.textContent;

        botaoEnviarTermo.disabled = true;

        try {

            if (!termoRegistrado) {

                const erros = validarTermoCompromisso();

                const formularioValido =
                    exibirErrosManifestacao(

                        formularioTermo,

                        "mensagem-erros",

                        erros

                    );

                if (!formularioValido) {

                    botaoEnviarTermo.disabled = false;

                    return;

                }


                const dadosTermo = coletarDadosTermo();


                // Gerar o PDF antes de invalidar o token

                botaoEnviarTermo.textContent =
                    "Gerando PDF...";

                documentoTermo =
                    await gerarPDFTermoCompromisso(

                        dadosRequerenteTermo,

                        dadosTermo

                    );


                // Registrar os compromissos no Neon

                botaoEnviarTermo.textContent =
                    "Registrando Termo...";

                await registrarTermoCompromisso(
                    dadosTermo
                );

                termoRegistrado = true;


                // Proteger os compromissos registrados

                protegerCamposAnteriores(
                    "#form-termo-compromisso"
                );

            }


            // Disponibilizar o documento para download

            const link = document.createElement("a");

            link.href =
                `data:application/pdf;base64,${documentoTermo.pdfBase64}`;

            link.download =
                documentoTermo.nomeArquivo;

            document.body.appendChild(link);

            link.click();

            link.remove();


            botaoEnviarTermo.textContent =
                "Baixar Termo de Compromisso novamente";

            document.getElementById(
                "mensagem-sucesso"
            ).textContent =

                "Termo de Compromisso registrado com sucesso. " +

                "Providencie sua inclusão no processo administrativo.";


        } catch (erro) {

            alert(erro.message);

            botaoEnviarTermo.textContent =
                textoOriginal;

        } finally {

            botaoEnviarTermo.disabled = false;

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
// INICIALIZAÇÃO DO TERMO DE COMPROMISSO
// ==========================================================

async function iniciarFormularioTermo() {

    botaoEnviarTermo.disabled = true;

    try {

        await verificarAcessoAfastamento(formularioTermo);

        // Recuperar os dados oficiais do requerimento

        dadosRequerenteTermo =
            await carregarDadosTermo();

        // Gerar os compromissos do formulário

        gerarSecoesFormularioTermo();

        // Configurar os compromissos conforme a carreira

        configurarCompromissosPorCarreira(
            dadosRequerenteTermo["tipo-cargo"]
        );

        // Preencher os dados do servidor

        preencherDadosTermo(
            dadosRequerenteTermo
        );

        // Atualizar a barra de progresso

        atualizarProgressoTermo();

        // Liberar o preenchimento e envio

        formularioTermo.hidden = false;
        botaoEnviarTermo.disabled = false;

    } catch (erro) {

        document.getElementById(
            "mensagem-sucesso"
        ).textContent = erro.message;

    }

}

iniciarFormularioTermo();