// ==========================================================
// AFASTAMENTO INTEGRAL
// FUNÇÕES COMPARTILHADAS DO TERMO DE COMPROMISSO
// ==========================================================

const formularioTermo = document.getElementById(
    "form-termo-compromisso"
);

const botaoEnviarTermo = document.getElementById(
    "enviar-termo"
);

const textoProgresso = document.getElementById(
    "texto-progresso"
);

const barraProgresso = document.getElementById(
    "barra-progresso"
);

botaoEnviarTermo.disabled = true;

// ==========================================================
// DENOMINAÇÕES PARA EXIBIÇÃO NO TERMO
// ==========================================================

const nomesUnidadesTermo = {

    "abelardo-luz": "Campus Abelardo Luz",
    "araquari": "Campus Araquari",
    "blumenau": "Campus Blumenau",
    "brusque": "Campus Brusque",
    "camboriu": "Campus Camboriú",
    "concordia": "Campus Concórdia",
    "fraiburgo": "Campus Fraiburgo",
    "ibirama": "Campus Ibirama",
    "luzerna": "Campus Luzerna",
    "rio-do-sul": "Campus Rio do Sul",
    "sao-bento": "Campus São Bento do Sul",
    "sao-francisco": "Campus São Francisco do Sul",
    "santa-rosa": "Campus Santa Rosa do Sul",
    "sombrio": "Campus Sombrio",
    "videira": "Campus Videira",
    "reitoria": "Reitoria Administrativa"

};

const nomesNiveisTermo = {

    mestrado: "Mestrado",
    doutorado: "Doutorado",
    posdoutorado: "Pós-Doutorado"

};

// ==========================================================
// FORMATAÇÃO DOS TEXTOS DOS COMPROMISSOS
// ==========================================================

function inserirTextoCompromisso(label, item) {

    const numeracao = document.createElement("strong");

    numeracao.textContent = `${item.numero} – `;

    label.appendChild(numeracao);

    // Declaração final integralmente em negrito

    if (item.id === "aceite-final") {

        const destaque = document.createElement("strong");

        destaque.textContent = item.texto;

        label.appendChild(destaque);

        return;

    }

    let textoRestante = item.texto;

    // Inserir os trechos destacados

    (item.destaques || []).forEach(function (trecho) {

        const posicao = textoRestante.indexOf(trecho);

        if (posicao === -1) {

            console.warn(
                "Destaque não localizado:",
                item.id,
                trecho
            );

            return;

        }

        label.appendChild(
            document.createTextNode(
                textoRestante.slice(0, posicao)
            )
        );

        const destaque = document.createElement("strong");

        destaque.textContent = trecho;

        label.appendChild(destaque);

        textoRestante = textoRestante.slice(
            posicao + trecho.length
        );

    });

    label.appendChild(
        document.createTextNode(textoRestante)
    );

}

// ==========================================================
// CRIAÇÃO DOS COMPROMISSOS DO TERMO
// ==========================================================

function criarCompromissoTermo(item) {

    const aceiteFinal = item.id === "aceite-final";

    const bloco = document.createElement("div");

    bloco.className = "acoes-compromisso";

    const label = document.createElement("label");

    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";

    checkbox.id = aceiteFinal
        ? "aceite-final"
        : `compromisso-${item.id}`;

    checkbox.name = aceiteFinal
        ? "aceite-final"
        : "compromissos";

    checkbox.value = aceiteFinal
        ? "sim"
        : item.id;

    checkbox.required = true;

    label.htmlFor = checkbox.id;

    if (item.somenteDocente) {

        label.classList.add("somente-docente");

    }

    // Asterisco de obrigatoriedade

    const obrigatorio = document.createElement("span");

    obrigatorio.className = "obrigatorio";

    obrigatorio.setAttribute("aria-hidden", "true");

    obrigatorio.textContent = "*";

    label.appendChild(obrigatorio);

    label.appendChild(document.createTextNode(" "));

    label.appendChild(checkbox);

    label.appendChild(document.createTextNode(" "));

    // Texto do compromisso

    inserirTextoCompromisso(label, item);

    bloco.appendChild(label);

    // Eventuais alíneas

    if (item.alineas?.length > 0) {

        const lista = document.createElement("ol");

        lista.className = "lista-alfa";

        lista.id = `condicoes-${item.id}`;

        checkbox.setAttribute(
            "aria-describedby",
            lista.id
        );

        item.alineas.forEach(function (alinea) {

            const elemento = document.createElement("li");

            elemento.textContent = alinea;

            lista.appendChild(elemento);

        });

        bloco.appendChild(lista);

    }

    return bloco;

}

// ==========================================================
// GERAÇÃO DAS SEÇÕES DO TERMO
// ==========================================================

function gerarSecoesFormularioTermo() {

    const container = document.getElementById(
        "secoes-termo"
    );

    const fragmento = document.createDocumentFragment();

    secoesTermo.forEach(function (secao) {

        const fieldset = document.createElement("fieldset");

        fieldset.className = "sectioncard";

        const legend = document.createElement("legend");

        legend.textContent = secao.titulo;

        fieldset.appendChild(legend);

        secao.compromissos.forEach(function (item) {

            fieldset.appendChild(
                criarCompromissoTermo(item)
            );

        });

        fragmento.appendChild(fieldset);

    });

    container.replaceChildren(fragmento);

}
// ==========================================================
// APLICABILIDADE DOS COMPROMISSOS POR CARREIRA
// ==========================================================

function configurarCompromissosPorCarreira(tipoCargo) {

    if (!["docente", "tae"].includes(tipoCargo)) {

        throw new Error(
            "Não foi possível identificar a carreira do servidor."
        );

    }

    const compromissosDocentes =
        formularioTermo.querySelectorAll(
            ".somente-docente"
        );

    compromissosDocentes.forEach(function (label) {

        const checkbox = label.querySelector(
            'input[type="checkbox"]'
        );

        const bloco = label.closest(
            ".acoes-compromisso"
        );

        // Remover eventual aviso anterior

        bloco.querySelectorAll(
            ".compromisso-nao-aplicavel"
        ).forEach(aviso => aviso.remove());

        if (tipoCargo === "tae") {

            const numeracao = label.querySelector(
                "strong"
            ).textContent.trim();

            checkbox.checked = false;
            checkbox.required = false;
            checkbox.disabled = true;

            label.hidden = true;

            const aviso = document.createElement("p");

            aviso.className = "compromisso-nao-aplicavel";

            const destaque = document.createElement("strong");

            destaque.textContent = numeracao + " ";

            aviso.appendChild(destaque);

            aviso.appendChild(
                document.createTextNode(
                    "Não se aplica à carreira do servidor."
                )
            );

            label.after(aviso);

        } else {

            checkbox.required = true;
            checkbox.disabled = false;

            label.hidden = false;

        }

    });

    atualizarProgressoTermo();

}
// ==========================================================
// IDENTIFICAÇÃO DOS COMPROMISSOS APLICÁVEIS
// ==========================================================

function obterCompromissosAplicaveis() {

    return Array.from(
        formularioTermo.querySelectorAll(
            'input[name="compromissos"]:not(:disabled)'
        )
    );

}

function obterItensObrigatoriosTermo() {

    const aceiteFinal = formularioTermo.querySelector(
        'input[name="aceite-final"]'
    );

    return [
        ...obterCompromissosAplicaveis(),
        aceiteFinal
    ];

}

// ==========================================================
// ATUALIZAÇÃO DO PROGRESSO DO TERMO
// ==========================================================

function atualizarProgressoTermo() {

    const itens = obterItensObrigatoriosTermo();

    const total = itens.length;

    const marcados = itens.filter(
        item => item.checked
    ).length;

    const percentual = total > 0
        ? Math.round((marcados / total) * 100)
        : 0;

    textoProgresso.textContent =
        `${marcados} de ${total} itens confirmados (${percentual}%)`;

    if (barraProgresso.tagName === "PROGRESS") {

        barraProgresso.max = 100;
        barraProgresso.value = percentual;

    } else {

        barraProgresso.style.width = `${percentual}%`;

        barraProgresso.setAttribute(
            "aria-valuenow",
            percentual
        );

    }

}

// ==========================================================
// MONITORAMENTO DOS COMPROMISSOS
// ==========================================================

formularioTermo.addEventListener("change", function (evento) {

    if (evento.target.matches('input[type="checkbox"]')) {

        atualizarProgressoTermo();

    }

});

// ==========================================================
// VALIDAÇÃO DO TERMO DE COMPROMISSO
// ==========================================================

function validarTermoCompromisso() {

    const erros = [];

    const compromissosPendentes =
        obterCompromissosAplicaveis().filter(
            compromisso => !compromisso.checked
        );

    const aceiteFinal = formularioTermo.querySelector(
        'input[name="aceite-final"]'
    );

    if (compromissosPendentes.length > 0) {

        erros.push({

            campo: compromissosPendentes[0],

            mensagem:
                `Confirme todos os compromissos aplicáveis à sua carreira. ` +
                `Itens pendentes: ${compromissosPendentes.length}.`

        });

    }

    if (!aceiteFinal.checked) {

        erros.push({

            campo: aceiteFinal,

            mensagem:
                "Confirme a declaração final de ciência e aceite do Termo de Compromisso."

        });

    }

    return erros;

}

// ==========================================================
// COLETA DOS DADOS DO TERMO
// ==========================================================

function coletarDadosTermo() {

    const compromissos = obterCompromissosAplicaveis()
        .filter(compromisso => compromisso.checked)
        .map(compromisso => compromisso.value);

    const aceiteFinal = formularioTermo.querySelector(
        'input[name="aceite-final"]'
    );

    return {

        compromissos: compromissos,

        "aceite-final":
            aceiteFinal.checked ? aceiteFinal.value : ""

    };

}