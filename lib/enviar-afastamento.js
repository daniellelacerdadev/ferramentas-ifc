// ==========================================================
// AFASTAMENTO INTEGRAL - ENVIO DE E-MAILS
// ==========================================================

import { neon } from "@neondatabase/serverless";

import {
    gerarPDFAfastamentoIntegral
} from "./gerar-pdf-afastamentointegral.js";

const sql = neon(
    process.env.VERCEL_ENV === "preview"
        ? process.env.DATABASE_URL_TESTE
        : process.env.DATABASE_URL
);

const remetente =
    "Sistema de Ferramentas IFC <nao-responda@concessoes.ifc.edu.br>";

// ==========================================================
// FUNÇÃO AUXILIAR PARA ENVIO DE E-MAILS
// ==========================================================

async function enviarEmail(conteudo, chaveIdempotencia) {

    const resposta = await fetch(
        "https://api.resend.com/emails",
        {
            method: "POST",

           headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
           "Content-Type": "application/json",
           "Idempotency-Key": chaveIdempotencia
        },

            body: JSON.stringify(conteudo)
        }
    );

    const resultado = await resposta.json();

    if (!resposta.ok) {

        throw new Error("Erro no envio do e-mail.");

    }

    return resultado;

}

// ==========================================================
// MODELO DE E-MAIL - CONFIRMAÇÃO AO SERVIDOR
// ==========================================================

function modeloEmailServidor(linkManifestacao) {

    return `
        <h2>Solicitação de Afastamento Integral</h2>

        <p>
            Sua solicitação de Afastamento Integral foi
            registrada por meio do formulário eletrônico
            disponibilizado pela Gestão de Pessoas.
        </p>

        <p>
            O PDF anexo contém os dados informados no
            requerimento e é encaminhado exclusivamente
            para conferência e registro.
        </p>

        <p>
            <strong>
                Este documento não deve ser utilizado
                para abertura do processo.
            </strong>
        </p>

        <h3>Encaminhamento à chefia imediata</h3>

        <p>
            Para dar continuidade à sua solicitação de
            Afastamento Integral, encaminhe à sua chefia
            imediata o link abaixo, destinado ao registro
            da respectiva manifestação.
        </p>

        <p>
                <a href="${linkManifestacao}">
                 ${linkManifestacao}
                </a>
        </p>

        <p>
           A chefia imediata deverá acessar o formulário
           eletrônico por meio desse link e registrar
           sua manifestação.
        </p>

        <p>
            Após essa etapa, o requerimento seguirá para
            manifestação das demais instâncias competentes.
        </p>

        <p>
            Após a conclusão das manifestações, você receberá
            o documento consolidado e as orientações para
            continuidade dos procedimentos administrativos.
        </p>

        <p>
            <strong>Atenção:</strong> o registro deste
            requerimento não representa a abertura do
            processo nem a concessão do afastamento integral.
        </p>

        <hr>

        <p>
            <strong>
                Esta é uma mensagem automática.
                Não responda a este e-mail.
            </strong>
        </p>
    `;

}


// ==========================================================
// ENVIO DOS E-MAILS INICIAIS DO AFASTAMENTO INTEGRAL
// ==========================================================

export async function enviarEmailsIniciais(afastamentoId) {

    // Recuperar os dados oficiais do requerimento

    const resultado = await sql`

        SELECT

            a.id,
            a.dados,
            a.status,
            a.email_servidor_enviado_em,
            a.email_chefia_enviado_em,
            t.token

        FROM afastamentos a

        INNER JOIN afastamentos_tokens t
            ON t.afastamento_id = a.id

        WHERE a.id = ${afastamentoId}::uuid

            AND t.etapa = 'chefia'

            AND t.utilizado = FALSE

            AND t.expira_em > CURRENT_TIMESTAMP

            AND a.status = 'aguardando_chefia'

        LIMIT 1;

    `;

    if (resultado.length === 0) {

        throw new Error(
            "Requerimento não encontrado ou indisponível."
        );

    }

    const afastamento = resultado[0];

    const dados = afastamento.dados;

    const emailServidor = dados.email;

    const emailChefia = dados["email-chefia"];

    const formatoEmail =
        /^[a-z0-9._%+-]+@ifc\.edu\.br$/i;

    if (

        typeof emailServidor !== "string" ||

        typeof emailChefia !== "string" ||

        !formatoEmail.test(emailServidor) ||

        !formatoEmail.test(emailChefia) ||

        emailServidor.toLowerCase() ===
            emailChefia.toLowerCase()

    ) {

        throw new Error(
            "Endereços institucionais inválidos."
        );

    }


    // Construir o link individual da chefia

    const appUrl = process.env.APP_URL;

    if (!appUrl) {

        throw new Error("APP_URL não configurada.");

    }

    const linkManifestacao = new URL(

        "/ferramentas/formularios/afastamento-integral/ai-manifestacaochefia.html",

        appUrl

    );

    if (linkManifestacao.protocol !== "https:") {

        throw new Error("URL da aplicação inválida.");

    }

    linkManifestacao.searchParams.set(

        "token",

        afastamento.token

    );


    // ======================================================
    // CONFIRMAÇÃO AO SERVIDOR
    // ======================================================

    if (!afastamento.email_servidor_enviado_em) {

        const documento =
            await gerarPDFAfastamentoIntegral(dados);

        await enviarEmail({

            from: remetente,

            to: [emailServidor],

            subject:
                "Solicitação registrada — Afastamento Integral",

           html: modeloEmailServidor(
                linkManifestacao.href
            ),

            attachments: [

                {
                    filename: documento.nomeArquivo,

                    content: documento.pdfBase64
                }

            ]

        }, `afastamento-${afastamento.id}-servidor`);


        await sql`

            UPDATE afastamentos

            SET

                email_servidor_enviado_em = CURRENT_TIMESTAMP,

                atualizado_em = CURRENT_TIMESTAMP

            WHERE id = ${afastamento.id}::uuid;

        `;

    }

    return {

        sucesso: true

    };

}