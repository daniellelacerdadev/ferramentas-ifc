// ==========================================================
// AFASTAMENTO INTEGRAL - ENVIO DE E-MAILS DA TRAMITAÇÃO
// ==========================================================
import { neon } from "@neondatabase/serverless";

import {
    obterEmailAutoridadeCompetente,
    obterEmailComissaoCompetente,
    identificarComissaoCompetente
} from "./destinatarios-afastamento.js";

const sql = neon(
    process.env.VERCEL_ENV === "preview"
        ? process.env.DATABASE_URL_TESTE
        : process.env.DATABASE_URL
);

const remetente =
    "Sistema de Ferramentas IFC <nao-responda@concessoes.ifc.edu.br>";

// ==========================================================
// COMUNICAÇÃO COM A API DO RESEND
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

        throw new Error(
            "Não foi possível encaminhar o e-mail."
        );

    }

    return resultado;

}

// ==========================================================
// FORMULÁRIOS DAS ETAPAS SUBSEQUENTES
// ==========================================================

const formulariosManifestacao = {

    direcao: "ai-manifestacao2instancia.html",

    comissao: "ai-parecercomissao.html"

};


// ==========================================================
// GERAÇÃO DOS LINKS INDIVIDUAIS
// ==========================================================

function gerarLinkManifestacao(etapa, token) {

    const appUrl = process.env.APP_URL;

    const formulario = formulariosManifestacao[etapa];

    if (!appUrl || !formulario || !token) {

        throw new Error(
            "Não foi possível gerar o link da manifestação."
        );

    }

    const url = new URL(
        `/ferramentas/formularios/afastamento-integral/${formulario}`,
        appUrl
    );

    if (url.protocol !== "https:") {

        throw new Error(
            "Endereço da aplicação inválido."
        );

    }

    url.searchParams.set("token", token);

    return url.href;

}

// ==========================================================
// MODELO DE E-MAIL - SEGUNDA INSTÂNCIA
// ==========================================================

function modeloEmailSegundaInstancia(linkManifestacao) {

    return `

        <h2>Solicitação de manifestação — Afastamento Integral</h2>

        <p>
            Uma solicitação de Afastamento Integral foi
            registrada e já possui a manifestação da
            chefia imediata do servidor requerente.
        </p>

        <p>
            O requerimento encontra-se disponível para
            manifestação da autoridade competente
            de segunda instância.
        </p>

        <p>
            Para consultar os dados da solicitação,
            a manifestação da chefia imediata e
            registrar sua manifestação, acesse:
        </p>

        <p>
            <a href="${linkManifestacao}"
               style="display: inline-block;
                      padding: 12px 20px;
                      background-color: #176b3a;
                      color: #ffffff;
                      text-decoration: none;
                      border-radius: 5px;
                      font-weight: bold;">
                Registrar manifestação
            </a>
        </p>

        <p>
            Em caso de manifestação desfavorável,
            será obrigatório apresentar a respectiva
            justificativa.
        </p>

        <p>
            Após o registro da manifestação,
            o requerimento seguirá para a comissão
            competente, conforme a carreira do servidor.
        </p>

        <p>
            <strong>Importante:</strong> o link é individual
            e destinado exclusivamente ao responsável
            pela manifestação.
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
// MODELO DE E-MAIL - CIS OU CPPD
// ==========================================================

function modeloEmailComissao(comissao, linkManifestacao) {

    return `

        <h2>Solicitação de parecer da ${comissao}</h2>

        <p>
            Uma solicitação de Afastamento Integral
            foi registrada e já possui as manifestações
            da chefia imediata e da autoridade competente
            de segunda instância.
        </p>

        <p>
            O requerimento encontra-se disponível
            para emissão do parecer da ${comissao}.
        </p>

        <p>
            Para consultar os dados do requerimento,
            as manifestações anteriores e registrar
            o parecer da comissão, acesse:
        </p>

        <p>
            <a href="${linkManifestacao}"
               style="display: inline-block;
                      padding: 12px 20px;
                      background-color: #176b3a;
                      color: #ffffff;
                      text-decoration: none;
                      border-radius: 5px;
                      font-weight: bold;">
                Registrar parecer da ${comissao}
            </a>
        </p>

        <p>
            O preenchimento do parecer é obrigatório,
            independentemente de a manifestação
            ser favorável ou desfavorável.
        </p>

        <p>
            Após o registro do parecer, será concluída
            a etapa de manifestações do requerimento.
        </p>

        <p>
            <strong>Importante:</strong> o link é individual
            e destinado exclusivamente à comissão
            responsável pela manifestação.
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
// ENCAMINHAMENTO À PRÓXIMA INSTÂNCIA
// ==========================================================

export async function encaminharProximaManifestacao(
    afastamentoId,
    dados,
    etapa,
    token
) {

    const linkManifestacao =
        gerarLinkManifestacao(etapa, token);

    let destinatario;

    let assunto;

    let conteudo;


    // SEGUNDA INSTÂNCIA

    if (etapa === "direcao") {

        destinatario =
            obterEmailAutoridadeCompetente(dados);

        assunto =
            "Solicitação de manifestação — Afastamento Integral";

        conteudo =
            modeloEmailSegundaInstancia(linkManifestacao);

    }


    // CIS OU CPPD

    else if (etapa === "comissao") {

        const comissao =
            identificarComissaoCompetente(dados);

        destinatario =
            obterEmailComissaoCompetente(dados);

        assunto =
            `Solicitação de parecer da ${comissao} — Afastamento Integral`;

        conteudo =
            modeloEmailComissao(
                comissao,
                linkManifestacao
            );

    }


    // ETAPA INVÁLIDA

    else {

        throw new Error(
            "Etapa de encaminhamento inválida."
        );

    }


    // ENCAMINHAR E-MAIL

    return await enviarEmail({

        from: remetente,

        to: [destinatario],

        subject: assunto,

        html: conteudo

    }, `afastamento-${afastamentoId}-${etapa}-${token}`);

}

// ==========================================================
// PROCESSAMENTO DO ENCAMINHAMENTO PENDENTE
// ==========================================================

export async function processarEncaminhamentoPendente(token) {

    // Recuperar o requerimento e a etapa correspondente

    const resultado = await sql`

        SELECT

            a.id,

            a.dados,

            a.status,

            t.token,

            t.etapa,

            t.email_enviado_em

        FROM afastamentos_tokens t

        INNER JOIN afastamentos a
            ON a.id = t.afastamento_id

        WHERE t.token = ${token}::uuid

            AND t.etapa IN ('direcao', 'comissao')

            AND t.utilizado = FALSE

            AND t.expira_em > CURRENT_TIMESTAMP

            AND (
                (t.etapa = 'direcao'
                    AND a.status = 'aguardando_direcao')

                OR

                (t.etapa = 'comissao'
                    AND a.status = 'aguardando_comissao')
            )

        LIMIT 1;

    `;

    if (resultado.length === 0) {

        throw new Error(
            "Encaminhamento não encontrado ou indisponível."
        );

    }

    const registro = resultado[0];

    // Evitar o reenvio de uma mensagem já encaminhada

    if (registro.email_enviado_em) {

        return {

            sucesso: true,

            jaEnviado: true

        };

    }

    // Registrar a tentativa de envio

    await sql`

        UPDATE afastamentos_tokens

        SET

            tentativas_envio = tentativas_envio + 1,

            ultima_tentativa_em = CURRENT_TIMESTAMP

        WHERE token = ${token}::uuid;

    `;

    try {

        // Encaminhar o link à instância competente

        await encaminharProximaManifestacao(

            registro.id,

            registro.dados,

            registro.etapa,

            registro.token

        );

        // Registrar a confirmação do envio

        await sql`

            UPDATE afastamentos_tokens

            SET

                email_enviado_em = CURRENT_TIMESTAMP,

                ultimo_erro_envio = NULL

            WHERE token = ${token}::uuid;

        `;

        return {

            sucesso: true,

            jaEnviado: false

        };

    } catch (erro) {

        // Registrar a falha para posterior recuperação

        await sql`

            UPDATE afastamentos_tokens

            SET ultimo_erro_envio =
                'Falha no processamento do encaminhamento'

            WHERE token = ${token}::uuid

                AND email_enviado_em IS NULL;

        `;

        throw erro;

    }

}