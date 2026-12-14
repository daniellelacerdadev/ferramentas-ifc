// ==========================================================
// AFASTAMENTO INTEGRAL - VERIFICAÇÃO DE ACESSO
// ==========================================================

let sessaoAfastamento = null;


// ==========================================================
// COMUNICAÇÃO COM A API DE VERIFICAÇÃO
// ==========================================================

async function consultarApiVerificacao(acao, codigo = null) {

    const token = obterTokenRequerimento();

    if (!token) {

        throw new Error("Link de acesso inválido.");

    }

    const resposta = await fetch(

        "/api/afastamento-verificacao",

        {

            method: "POST",

            cache: "no-store",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                token,
                acao,
                codigo
            })

        }

    );

    const resultado = await resposta.json();

    if (!resposta.ok || !resultado.sucesso) {

        throw new Error(

            resultado.erro ||
            "Não foi possível verificar o acesso."

        );

    }

    return resultado;

}


// ==========================================================
// INTERFACE DE VERIFICAÇÃO
// ==========================================================

function verificarAcessoAfastamento(formulario) {

    if (sessaoAfastamento) {

        return Promise.resolve(sessaoAfastamento);

    }

    return new Promise(function (resolve, reject) {

        const token = obterTokenRequerimento();

        if (!token) {

            reject(new Error("Link de acesso inválido."));

            return;

        }


        // Ocultar o formulário durante a verificação

        formulario.hidden = true;


        // Criar a área de verificação

        const painel = document.createElement("section");

        painel.className = "sectioncard";

        painel.id = "painel-verificacao-acesso";


        painel.innerHTML = `

            <h2>Verificação de acesso</h2>

            <p>
                Para proteger os dados pessoais do requerente,
                é necessário confirmar seu acesso ao e-mail
                institucional responsável por esta etapa.
            </p>

            <p>
                Solicite o código de verificação e consulte
                sua caixa de entrada.
            </p>

            <button type="button"
                    id="solicitar-codigo">
                Solicitar código de verificação
            </button>

            <div id="campo-verificacao" hidden>

                <div class="campo">

                    <label for="codigo-verificacao">
                        Código de verificação
                    </label>

                    <input type="text"
                           id="codigo-verificacao"
                           inputmode="numeric"
                           autocomplete="one-time-code"
                           maxlength="6"
                           pattern="[0-9]{6}">

                </div>

                <button type="button"
                        id="confirmar-codigo">
                    Confirmar acesso
                </button>

            </div>

            <p id="mensagem-verificacao"
               role="status"
               aria-live="polite"></p>

        `;


        formulario.before(painel);


        const botaoSolicitar =
            painel.querySelector("#solicitar-codigo");

        const botaoConfirmar =
            painel.querySelector("#confirmar-codigo");

        const campoCodigo =
            painel.querySelector("#codigo-verificacao");

        const campoVerificacao =
            painel.querySelector("#campo-verificacao");

        const mensagem =
            painel.querySelector("#mensagem-verificacao");


        // Permitir somente números no código

        campoCodigo.addEventListener("input", function () {

            this.value = this.value
                .replace(/\D/g, "")
                .slice(0, 6);

        });


        // ==================================================
        // SOLICITAR CÓDIGO
        // ==================================================

        botaoSolicitar.addEventListener(
            "click",
            async function () {

                botaoSolicitar.disabled = true;

                mensagem.textContent =
                    "Enviando código de verificação...";

                try {

                    const resultado =
                        await consultarApiVerificacao(
                            "solicitar"
                        );

                    mensagem.textContent =
                        resultado.mensagem;

                    campoVerificacao.hidden = false;

                    campoCodigo.value = "";

                    campoCodigo.focus();

                    botaoSolicitar.textContent =
                        "Solicitar novo código";

                    setTimeout(function () {

                        botaoSolicitar.disabled = false;

                    }, 60000);

                } catch (erro) {

                    mensagem.textContent = erro.message;

                    botaoSolicitar.disabled = false;

                }

            }
        );


        // ==================================================
        // CONFIRMAR CÓDIGO
        // ==================================================

        botaoConfirmar.addEventListener(
            "click",
            async function () {

                const codigo = campoCodigo.value.trim();

                if (!/^\d{6}$/.test(codigo)) {

                    mensagem.textContent =
                        "Informe o código de seis dígitos.";

                    campoCodigo.focus();

                    return;

                }

                botaoConfirmar.disabled = true;
                botaoSolicitar.disabled = true;

                mensagem.textContent =
                    "Verificando código...";

                try {

                    const resultado =
                        await consultarApiVerificacao(
                            "confirmar",
                            codigo
                        );

                    sessaoAfastamento = resultado.sessao;

                    painel.remove();

                    resolve(sessaoAfastamento);

                } catch (erro) {

                    mensagem.textContent = erro.message;

                    botaoConfirmar.disabled = false;
                    botaoSolicitar.disabled = false;

                }

            }
        );


        // Permitir confirmação pela tecla Enter

        campoCodigo.addEventListener(
            "keydown",
            function (evento) {

                if (evento.key === "Enter") {

                    evento.preventDefault();

                    if (!botaoConfirmar.disabled) {

                        botaoConfirmar.click();

                    }

                }

            }
        );

    });

}


// ==========================================================
// CABEÇALHO DE AUTORIZAÇÃO PARA AS REQUISIÇÕES
// ==========================================================

function obterCabecalhoSessaoAfastamento() {

    return {

        "x-afastamento-sessao":
            sessaoAfastamento || ""

    };

}