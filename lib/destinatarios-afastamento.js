// ==========================================================
// AFASTAMENTO INTEGRAL - DESTINATÁRIOS DA TRAMITAÇÃO
// ==========================================================

 // ==========================================================
// E-MAILS INSTITUCIONAIS DAS DIREÇÕES-GERAIS
// ==========================================================

const emailsDirecoes = {

    "abelardo-luz": "direcao.abelardoluz@ifc.edu.br",
    "araquari": "direcao.araquari@ifc.edu.br",
    "blumenau": "direcao.blumenau@ifc.edu.br",
    "brusque": "direcao.brusque@ifc.edu.br",
    "camboriu": "direcao.camboriu@ifc.edu.br",
    "concordia": "direcao.concordia@ifc.edu.br",
    "fraiburgo": "direcao.fraiburgo@ifc.edu.br",
    "ibirama": "direcao.ibirama@ifc.edu.br",
    "luzerna": "direcao.luzerna@ifc.edu.br",
    "rio-do-sul": "direcao.riodosul@ifc.edu.br",
    "santa-rosa": "direcao.srs@ifc.edu.br",
    "sombrio": "direcao.sombrio@ifc.edu.br",
    "sao-bento": "direcaogeral.sbs@ifc.edu.br",
    "sao-francisco": "direcao.sfs@ifc.edu.br",
    "videira": "direcao.videira@ifc.edu.br"

};

// ==========================================================
// E-MAILS INSTITUCIONAIS DA REITORIA
// ==========================================================

const emailsReitoria = {

    gabinete: "gabinete@ifc.edu.br",

    corregedoria: "gabinete@ifc.edu.br",

    procuradoria: "gabinete@ifc.edu.br",

    auditoria: "auditoria@ifc.edu.br",

    propessoas: "propessoas@ifc.edu.br",

    proen: "proen@ifc.edu.br",

    proad: "proad@ifc.edu.br",

    progeti: "progeti@ifc.edu.br",

    proeppi: "proeppi@ifc.edu.br"

};

// ==========================================================
// E-MAILS INSTITUCIONAIS DA CIS
// ==========================================================

const emailsCIS = {

    "abelardo-luz": "cis.abelardoluz@ifc.edu.br",
    "araquari": "cis.araquari@ifc.edu.br",
    "blumenau": "cis.blumenau@ifc.edu.br",
    "brusque": "cis.brusque@ifc.edu.br",
    "camboriu": "cis.camboriu@ifc.edu.br",
    "concordia": "cis.concordia@ifc.edu.br",
    "fraiburgo": "cis.fraiburgo@ifc.edu.br",
    "ibirama": "cis.ibirama@ifc.edu.br",
    "luzerna": "cis.luzerna@ifc.edu.br",
    "rio-do-sul": "cis.riodosul@ifc.edu.br",
    "santa-rosa": "cis.srs@ifc.edu.br",
    "sao-bento": "cis.sbs@ifc.edu.br",
    "sao-francisco": "cis.sfs@ifc.edu.br",
    "sombrio": "cis.sombrio@ifc.edu.br",
    "videira": "cis.videira@ifc.edu.br",
    "reitoria": "cis.reitoria@ifc.edu.br"

};

// ==========================================================
// E-MAILS INSTITUCIONAIS DA CPPD
// ==========================================================

const emailsCPPD = {

    "abelardo-luz": "cppd.abelardoluz@ifc.edu.br",
    "araquari": "cppd.araquari@ifc.edu.br",
    "blumenau": "cppd.blumenau@ifc.edu.br",
    "brusque": "cppd.brusque@ifc.edu.br",
    "camboriu": "cppd.camboriu@ifc.edu.br",
    "concordia": "cppd.concordia@ifc.edu.br",
    "fraiburgo": "cppd.fraiburgo@ifc.edu.br",
    "ibirama": "cppd.ibirama@ifc.edu.br",
    "luzerna": "cppd.luzerna@ifc.edu.br",
    "rio-do-sul": "cppd.riodosul@ifc.edu.br",
    "santa-rosa": "cppd.srs@ifc.edu.br",
    "sao-bento": "cppd.sbs@ifc.edu.br",
    "sao-francisco": "cppd.sfs@ifc.edu.br",
    "sombrio": "cppd.sombrio@ifc.edu.br",
    "videira": "cppd.videira@ifc.edu.br",
    "reitoria": "cppd@ifc.edu.br"

};

// ==========================================================
// IDENTIFICAÇÃO DA COMISSÃO COMPETENTE
// ==========================================================

export function identificarComissaoCompetente(dados) {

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
// IDENTIFICAÇÃO DA AUTORIDADE DE SEGUNDA INSTÂNCIA
// ==========================================================

export function identificarAutoridadeCompetente(dados) {

    if (!dados.exercicio) {

        throw new Error(
            "Unidade de exercício não informada."
        );

    }

    // Servidores em exercício nos campi

    if (dados.exercicio !== "reitoria") {

        return {

            tipo: "diretor-geral",

            unidade: dados.exercicio

        };

    }

    // Servidores em exercício na Reitoria

    const unidade = dados.unidadm;

    switch (unidade) {

        case "gabinete":
        case "corregedoria":
        case "procuradoria":

            return {

                tipo: "reitor",

                unidade: unidade

            };

        case "auditoria":

            return {

                tipo: "auditor-chefe",

                unidade: unidade

            };

        case "proad":
        case "proen":
        case "progeti":
        case "propessoas":
        case "proeppi":

            return {

                tipo: "pro-reitor",

                unidade: unidade

            };

        default:

            throw new Error(
                "Unidade administrativa não identificada."
            );

    }

}

// ==========================================================
// OBTENÇÃO DO E-MAIL DA AUTORIDADE COMPETENTE
// ==========================================================

export function obterEmailAutoridadeCompetente(dados) {

    const autoridade =
        identificarAutoridadeCompetente(dados);

    let email;

    if (autoridade.tipo === "diretor-geral") {

        email = emailsDirecoes[autoridade.unidade];

    } else {

        email = emailsReitoria[autoridade.unidade];

    }

    if (!email) {

        throw new Error(
            "Não foi possível identificar o e-mail " +
            "da autoridade competente."
        );

    }

    return email;

}

// ==========================================================
// OBTENÇÃO DO E-MAIL DA COMISSÃO COMPETENTE
// ==========================================================

export function obterEmailComissaoCompetente(dados) {

    const comissao =
        identificarComissaoCompetente(dados);

    const unidade = dados.exercicio;

    if (!unidade) {

        throw new Error(
            "Unidade de exercício não informada."
        );

    }

    const emailsComissao =
        comissao === "CIS"
            ? emailsCIS
            : emailsCPPD;

    const email = Object.hasOwn(emailsComissao, unidade)
        ? emailsComissao[unidade]
        : null;

    if (!email) {

        throw new Error(
            `Não foi possível identificar o e-mail da ${comissao}.`
        );

    }

    return email;

}

// ==========================================================
// E-MAILS INSTITUCIONAIS DA GESTÃO DE PESSOAS
// ==========================================================

const emailsCGP = {

    "abelardo-luz": "cgp.abelardoluz@ifc.edu.br",
    "araquari": "cgp.araquari@ifc.edu.br",
    "blumenau": "cgp.blumenau@ifc.edu.br",
    "brusque": "cgp.brusque@ifc.edu.br",
    "camboriu": "cgp.camboriu@ifc.edu.br",
    "concordia": "cgp.concordia@ifc.edu.br",
    "fraiburgo": "cgp.fraiburgo@ifc.edu.br",
    "ibirama": "cgp.ibirama@ifc.edu.br",
    "luzerna": "cgp.luzerna@ifc.edu.br",
    "rio-do-sul": "cgp.riodosul@ifc.edu.br",
    "sao-bento": "cgp.sbs@ifc.edu.br",
    "sao-francisco": "cgp.sfs@ifc.edu.br",
    "santa-rosa": "cgp.srs@ifc.edu.br",
    "sombrio": "cgp.sombrio@ifc.edu.br",
    "videira": "cgp.videira@ifc.edu.br",
    "reitoria": "concessoes@ifc.edu.br"

};


// ==========================================================
// OBTENÇÃO DO E-MAIL DA GESTÃO DE PESSOAS
// ==========================================================

export function obterEmailGestaoPessoas(dados) {

    const unidade = dados.lotacao;

    const email = Object.hasOwn(emailsCGP, unidade)
        ? emailsCGP[unidade]
        : null;

    if (!email) {

        throw new Error(
            "Não foi possível identificar a unidade de Gestão de Pessoas."
        );

    }

    return email;

}