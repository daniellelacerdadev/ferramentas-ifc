// ==========================================================
// AFASTAMENTO INTEGRAL - REGISTRO DO REQUERIMENTO
// ==========================================================

import { neon } from "@neondatabase/serverless";

import {
    obterEmailAutoridadeCompetente,
    obterEmailComissaoCompetente
} from "../lib/destinatarios-afastamento.js";

import {
    enviarEmailsIniciais
} from "../lib/enviar-afastamento.js";

const sql = neon(
    process.env.VERCEL_ENV === "preview"
        ? process.env.DATABASE_URL_TESTE
        : process.env.DATABASE_URL
);


// ==========================================================
// VALIDAÇÃO INICIAL DO REQUERIMENTO
// ==========================================================

function validarRequerimento(dados) {

    if (
        !dados ||
        typeof dados !== "object" ||
        Array.isArray(dados)
    ) {

        throw new Error(
            "Dados do requerimento inválidos."
        );

    }

    const camposObrigatorios = [

        "nome",
        "matricula",
        "cpf",
        "email",
        "tipo-cargo",
        "lotacao",
        "exercicio",
        "chefia",
        "email-chefia",
        "nivel"

    ];

    for (const campo of camposObrigatorios) {

        if (
            typeof dados[campo] !== "string" ||
            !dados[campo].trim()
        ) {

            throw new Error(
                `Campo obrigatório não informado: ${campo}.`
            );

        }

    }


    // Validar a carreira

    if (!["tae", "docente"].includes(dados["tipo-cargo"])) {

        throw new Error(
            "Carreira inválida."
        );

    }


    // Validar os endereços institucionais

    const formatoEmail =
        /^[a-z0-9._%+-]+@ifc\.edu\.br$/i;

    const emailServidor =
        dados.email.trim().toLowerCase();

    const emailChefia =
        dados["email-chefia"].trim().toLowerCase();

    if (
        !formatoEmail.test(emailServidor) ||
        !formatoEmail.test(emailChefia) ||
        emailServidor === emailChefia
    ) {

        throw new Error(
            "Endereços institucionais inválidos."
        );

    }


    // Conferir se existe encaminhamento para as
    // instâncias competentes

    obterEmailAutoridadeCompetente(dados);

    obterEmailComissaoCompetente(dados);


    return {

        ...dados,

        email: emailServidor,

        "email-chefia": emailChefia

    };

}


// ==========================================================
// REGISTRO DO REQUERIMENTO
// ==========================================================

export default async function handler(req, res) {

    res.setHeader("Cache-Control", "no-store");

    if (req.method !== "POST") {

        res.setHeader("Allow", "POST");

        return res.status(405).json({

            sucesso: false,

            erro: "Método não permitido."

        });

    }

    try {

        const { dados } = req.body || {};

        let dadosValidados;

        try {

            dadosValidados =
                validarRequerimento(dados);

        } catch (erro) {

            return res.status(400).json({

                sucesso: false,

                erro: erro.message

            });

        }


        // Registrar o requerimento e criar o token
        // individual da chefia imediata

        const resultado = await sql`

            WITH novo_afastamento AS (

                INSERT INTO afastamentos (
                    dados
                )

                VALUES (
                    ${JSON.stringify(dadosValidados)}::jsonb
                )

                RETURNING id

            ),

            novo_token AS (

                INSERT INTO afastamentos_tokens (

                    afastamento_id,

                    etapa,

                    expira_em

                )

                SELECT

                    id,

                    'chefia',

                    CURRENT_TIMESTAMP + INTERVAL '30 days'

                FROM novo_afastamento

                RETURNING afastamento_id

            )

            SELECT afastamento_id

            FROM novo_token;

        `;


       const afastamentoId =
    resultado[0].afastamento_id;

let encaminhamento = "enviado";


try {

    await enviarEmailsIniciais(
        afastamentoId
    );

} catch (erro) {

    encaminhamento = "pendente";

    console.error(
        "Requerimento registrado, mas encaminhamento pendente."
    );

}


    return res.status(201).json({

       sucesso: true,

       mensagem:

         encaminhamento === "enviado"

            ? "Requerimento registrado e encaminhado com sucesso."

            : "Requerimento registrado. Encaminhamento pendente.",

     afastamentoId,

     encaminhamento

     });

    } catch (erro) {

        console.error(
            "Erro no registro do afastamento:",
            erro.code || "Erro interno"
        );

        return res.status(500).json({

            sucesso: false,

            erro:
                "Não foi possível registrar o requerimento."

        });

    }

}