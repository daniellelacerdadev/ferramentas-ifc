import { neon } from "@neondatabase/serverless";
import { timingSafeEqual } from "node:crypto";

import {
    enviarEmailsIniciais
} from "../lib/enviar-afastamento.js";

import {
    processarEncaminhamentoPendente
} from "../lib/emails-afastamento.js";

import {
    finalizarAfastamento
} from "../lib/finalizar-afastamento.js";

const sql = neon(
    process.env.VERCEL_ENV === "preview"
        ? process.env.DATABASE_URL_TESTE
        : process.env.DATABASE_URL
);

function acessoAutorizado(req) {

    const chave = process.env.AFASTAMENTO_AUTH_SECRET;

    const autorizacao = req.headers.authorization;

    if (!chave || typeof autorizacao !== "string") {
        return false;
    }

    const esperado = Buffer.from(`Bearer ${chave}`);
    const recebido = Buffer.from(autorizacao);

    return esperado.length === recebido.length &&
        timingSafeEqual(esperado, recebido);

}

export default async function handler(req, res) {

    res.setHeader("Cache-Control", "no-store");

    if (req.method !== "POST") {

        res.setHeader("Allow", "POST");

        return res.status(405).json({
            sucesso: false,
            erro: "Método não permitido."
        });

    }

    if (!acessoAutorizado(req)) {

        return res.status(401).json({
            sucesso: false,
            erro: "Acesso não autorizado."
        });

    }

    const { afastamentoId } = req.body || {};

    if (
        typeof afastamentoId !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(afastamentoId)
    ) {

        return res.status(400).json({
            sucesso: false,
            erro: "Identificador inválido."
        });

    }

    try {

        const registros = await sql`

            SELECT
                a.id,
                a.status,
                t.token

            FROM afastamentos a

            LEFT JOIN afastamentos_tokens t
                ON t.afastamento_id = a.id
                AND t.utilizado = FALSE
                AND t.expira_em > CURRENT_TIMESTAMP
                AND (
                    (a.status = 'aguardando_chefia'
                        AND t.etapa = 'chefia')

                    OR

                    (a.status = 'aguardando_direcao'
                        AND t.etapa = 'direcao')

                    OR

                    (a.status = 'aguardando_comissao'
                        AND t.etapa = 'comissao')
                )

            WHERE a.id = ${afastamentoId}::uuid

            LIMIT 1;

        `;

        if (registros.length === 0) {

            return res.status(404).json({
                sucesso: false,
                erro: "Requerimento não encontrado."
            });

        }

        const registro = registros[0];

        switch (registro.status) {

            case "aguardando_chefia":

                await enviarEmailsIniciais(registro.id);
                break;

            case "aguardando_direcao":
            case "aguardando_comissao":

                if (!registro.token) {
                    throw new Error("Token indisponível.");
                }

                await processarEncaminhamentoPendente(
                    registro.token
                );

                break;

            case "concluido":

                await finalizarAfastamento(registro.id);
                break;

            default:

                throw new Error("Status inválido.");

        }

        return res.status(200).json({

            sucesso: true,

            mensagem:
                "Processamento dos encaminhamentos concluído."

        });

    } catch (erro) {

        console.error(
            "Falha no reprocessamento do afastamento."
        );

        return res.status(500).json({

            sucesso: false,

            erro:
                "Não foi possível concluir o reprocessamento."

        });

    }

}