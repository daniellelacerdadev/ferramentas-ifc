// ==========================================================
// AFASTAMENTO INTEGRAL - TRAMITAÇÃO DAS MANIFESTAÇÕES
// ==========================================================

import { neon } from "@neondatabase/serverless";

import {
    processarEncaminhamentoPendente
} from "../lib/emails-afastamento.js";

import {
    finalizarAfastamento
} from "../lib/finalizar-afastamento.js";

import {
    validarSessaoAutorizada
} from "../lib/verificacao-afastamento.js";

import {
    gerarHashSessao
} from "../lib/autorizacao-afastamento.js";

const sql = neon(
    process.env.VERCEL_ENV === "preview"
        ? process.env.DATABASE_URL_TESTE
        : process.env.DATABASE_URL
);


// ==========================================================
// CONFIGURAÇÃO DAS ETAPAS DA TRAMITAÇÃO
// ==========================================================

const etapas = {

    chefia: {
        statusAtual: "aguardando_chefia",
        proximoStatus: "aguardando_direcao",
        proximaEtapa: "direcao"
    },

    direcao: {
        statusAtual: "aguardando_direcao",
        proximoStatus: "aguardando_comissao",
        proximaEtapa: "comissao"
    },

    comissao: {
        statusAtual: "aguardando_comissao",
        proximoStatus: "concluido",
        proximaEtapa: "termo"
    }

};

// ==========================================================
// CONFIGURAÇÃO DOS CAMPOS DAS MANIFESTAÇÕES
// ==========================================================

const camposManifestacoes = {

    chefia: {

        manifestacao: "manifestacao",

        observacao: "observacao-chefia",

        responsavel: "chefia-manifestacao",

        data: "data-manifestacao-chefia",

        camposAdicionais: [
            "interesse-institucional",
            "redistribuicao-tarefas"
        ],

        parecerObrigatorio: false

    },

    direcao: {

        manifestacao: "manifestacao-2instancia",

        observacao: "observacao-2instancia",

        responsavel: "2instancia-manifestacao",

        data: "data-2instancia",

        camposAdicionais: [],

        parecerObrigatorio: false

    },

    comissao: {

        manifestacao: "parecer-comissao",

        observacao: "observacao-comissao",

        responsavel: "responsavel-comissao",

        data: "data-comissao",

        camposAdicionais: [],

        parecerObrigatorio: true

    }

};


// ==========================================================
// VALIDAÇÃO DO FORMATO DO TOKEN
// ==========================================================

    function tokenValido(token) {

    return typeof token === "string" &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
            .test(token);

}


// ==========================================================
// CONSULTA DO REQUERIMENTO POR TOKEN
// ==========================================================

async function buscarRequerimento(token) {

    const resultado = await sql`

        SELECT
            a.id,
            a.dados,
            a.manifestacoes,
            a.status,
            t.etapa,
            t.utilizado,
            t.expira_em

        FROM afastamentos a

        INNER JOIN afastamentos_tokens t
            ON t.afastamento_id = a.id

        WHERE t.token = ${token}::uuid

            AND t.utilizado = FALSE

            AND t.expira_em > CURRENT_TIMESTAMP

        LIMIT 1;

    `;

    if (resultado.length === 0) {

        return null;

    }

    const registro = resultado[0];

    const configuracao = etapas[registro.etapa];

    if (
        !configuracao ||
        registro.status !== configuracao.statusAtual
    ) {

        return null;

    }

    return registro;

}

// ==========================================================
// VALIDAÇÃO DOS DADOS DA MANIFESTAÇÃO
// ==========================================================

function validarDadosManifestacao(etapa, dados) {

    const configuracao = camposManifestacoes[etapa];

    if (
        !configuracao ||
        !dados ||
        typeof dados !== "object" ||
        Array.isArray(dados)
    ) {

        throw new Error(
            "Dados da manifestação inválidos."
        );

    }

    const dadosValidados = {};

    // Recuperar somente os campos permitidos

    const camposPermitidos = [

        configuracao.manifestacao,

        configuracao.observacao,

        configuracao.responsavel,

        ...configuracao.camposAdicionais

    ];

    for (const campo of camposPermitidos) {

        if (
            dados[campo] !== undefined &&
            typeof dados[campo] !== "string"
        ) {

            throw new Error(
                "Formato de preenchimento inválido."
            );

        }

        dadosValidados[campo] =
            dados[campo]?.trim() || "";

    }

    // Validar a manifestação

    const manifestacao =
        dadosValidados[configuracao.manifestacao];

    if (!["sim", "nao"].includes(manifestacao)) {

        throw new Error(
            "Informe se a manifestação é favorável ou desfavorável."
        );

    }

    // Validar a identificação do responsável

    if (!dadosValidados[configuracao.responsavel]) {

        throw new Error(
            "Informe o nome do responsável pela manifestação."
        );

    }

    // Validar a justificativa ou parecer

    if (

        (
            manifestacao === "nao" ||
            configuracao.parecerObrigatorio
        ) &&

        !dadosValidados[configuracao.observacao]

    ) {

        throw new Error(
            "Apresente a justificativa ou o parecer obrigatório."
        );

    }

    // Validar os campos adicionais da etapa

    for (const campo of configuracao.camposAdicionais) {

        if (!dadosValidados[campo]) {

            throw new Error(
                "Preencha todos os campos obrigatórios da manifestação."
            );

        }

    }

    // Registrar a data pelo back-end
    // Considerando o horário oficial de Brasília

    dadosValidados[configuracao.data] =
        new Intl.DateTimeFormat("sv-SE", {

            timeZone: "America/Sao_Paulo",

            year: "numeric",

            month: "2-digit",

            day: "2-digit"

        }).format(new Date());

    return dadosValidados;

}

// ==========================================================
// REGISTRO DA MANIFESTAÇÃO E AVANÇO DA TRAMITAÇÃO
// ==========================================================

async function registrarManifestacao(req, res) {

    const { token, dados } = req.body || {};

    if (!tokenValido(token)) {

        return res.status(400).json({
            sucesso: false,
            erro: "Token inválido."
        });

    }

    const registro = await buscarRequerimento(token);

    if (!registro) {

        return res.status(404).json({
            sucesso: false,
            erro: "Link inválido, expirado ou já utilizado."
        });

    }

    // Validar os dados recebidos

    let dadosValidados;

    try {

        dadosValidados = validarDadosManifestacao(
            registro.etapa,
            dados
        );

    } catch (erro) {

        return res.status(400).json({
            sucesso: false,
            erro: erro.message
        });

    }

    // Identificar a próxima etapa

    const configuracao = etapas[registro.etapa];

        const hashSessaoRegistro = gerarHashSessao(

    token,

    req.headers["x-afastamento-sessao"]

);

    // Registrar a manifestação e avançar a tramitação

    const resultado = await sql`

        WITH afastamento_atualizado AS (

            UPDATE afastamentos a

            SET

                manifestacoes = jsonb_set(
                    a.manifestacoes,
                    ARRAY[${registro.etapa}::text],
                    ${JSON.stringify(dadosValidados)}::jsonb,
                    TRUE
                ),

                status = ${configuracao.proximoStatus},

                atualizado_em = CURRENT_TIMESTAMP

            WHERE a.id = ${registro.id}::uuid

                AND a.status = ${configuracao.statusAtual}

                AND EXISTS (

                    SELECT 1

                    FROM afastamentos_tokens t

                    WHERE t.token = ${token}::uuid

                        AND t.afastamento_id = a.id

                        AND t.etapa = ${registro.etapa}

                        AND t.utilizado = FALSE

                        AND t.expira_em > CURRENT_TIMESTAMP

                        AND t.sessao_hash = ${hashSessaoRegistro}

                        AND t.sessao_expira_em > CURRENT_TIMESTAMP

                        FOR UPDATE OF t

                )

            RETURNING id, status

        ),

        token_utilizado AS (

            UPDATE afastamentos_tokens t

            SET

                utilizado = TRUE,

                utilizado_em = CURRENT_TIMESTAMP

            FROM afastamento_atualizado a

            WHERE t.token = ${token}::uuid

                AND t.afastamento_id = a.id

            RETURNING t.afastamento_id

        ),

        novo_token AS (

            INSERT INTO afastamentos_tokens (

                afastamento_id,
                etapa,
                expira_em

            )

    SELECT

        afastamento_id,

        ${configuracao.proximaEtapa}::text,

        CURRENT_TIMESTAMP + INTERVAL '30 days'

    FROM token_utilizado

    WHERE ${configuracao.proximaEtapa}::text
        IS NOT NULL

    RETURNING afastamento_id, token

)

        SELECT

            a.id,

            a.status,

            n.token AS proximo_token

        FROM afastamento_atualizado a

        INNER JOIN token_utilizado t
            ON t.afastamento_id = a.id

        LEFT JOIN novo_token n
            ON n.afastamento_id = a.id;

    `;

    if (resultado.length === 0) {

        return res.status(409).json({
            sucesso: false,
            erro: "Esta manifestação já foi processada ou não está mais disponível."
        });

    }

    // ==========================================================
// ENCAMINHAMENTO AUTOMÁTICO E ENCERRAMENTO
// ==========================================================

const novoRegistro = resultado[0];

let encaminhamento = "nao_aplicavel";

if (
    configuracao.proximaEtapa &&
    novoRegistro.proximo_token
) {

    try {

        // Encerramento das manifestações

        if (configuracao.proximaEtapa === "termo") {

            await finalizarAfastamento(
                novoRegistro.id
            );

        } else {

            // Encaminhamento à próxima instância

            await processarEncaminhamentoPendente(
                novoRegistro.proximo_token
            );

        }

        encaminhamento = "enviado";

    } catch (erro) {

        encaminhamento = "pendente";

        console.error(
            "Manifestação registrada, mas encaminhamento pendente."
        );

     }

}

        return res.status(200).json({

     sucesso: true,

    mensagem:
        encaminhamento === "pendente"

            ? "Manifestação registrada. Encaminhamento pendente."

            : "Manifestação registrada com sucesso.",

    status: novoRegistro.status,

    proximaEtapa: configuracao.proximaEtapa,

    encaminhamento: encaminhamento

});

}

// ==========================================================
// CARREGAMENTO DOS DADOS PARA MANIFESTAÇÃO
// ==========================================================

async function consultarManifestacao(req, res) {

    const { token } = req.query;

    if (!tokenValido(token)) {

        return res.status(400).json({
            sucesso: false,
            erro: "Link de manifestação inválido."
        });

    }

    const registro = await buscarRequerimento(token);

    if (!registro) {

        return res.status(404).json({
            sucesso: false,
            erro: "Link inválido, expirado ou já utilizado."
        });

    }

    return res.status(200).json({

        sucesso: true,

        etapa: registro.etapa,

        status: registro.status,

        dados: registro.dados,

        manifestacoes: registro.manifestacoes

    });

}

// ==========================================================
// CONTROLE DAS REQUISIÇÕES HTTP
// ==========================================================

export default async function handler(req, res) {

    res.setHeader("Cache-Control", "no-store");

    try {

        // ======================================================
        // VERIFICAÇÃO DA AUTORIZAÇÃO DE ACESSO
        // ======================================================

    if (["GET", "POST"].includes(req.method)) {

        const token = req.method === "GET"

         ? req.query?.token

         : req.body?.token;


         const sessao =
             req.headers["x-afastamento-sessao"];


        const acessoAutorizado =
            await validarSessaoAutorizada(
                token,
                 sessao
        );


        if (!acessoAutorizado) {

            return res.status(401).json({

            sucesso: false,

            erro:
                "Verificação de acesso necessária ou sessão expirada."

        });

    }

}

        // Consultar o requerimento

        if (req.method === "GET") {

            return await consultarManifestacao(req, res);

        }

        // Registro das manifestações

          if (req.method === "POST") {

        return await registrarManifestacao(req, res);

    }

        // Bloquear métodos não permitidos

        res.setHeader("Allow", "GET, POST");

        return res.status(405).json({
            sucesso: false,
            erro: "Método não permitido."
        });

    } catch (erro) {

        console.error(
            "Erro no processamento da manifestação:",
            erro.code || "Erro interno"
        );

        return res.status(500).json({
            sucesso: false,
            erro: "Não foi possível processar a manifestação."
        });

    }

}