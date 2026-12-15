// ==========================================================
// AFASTAMENTO INTEGRAL - ENCERRAMENTO DAS MANIFESTAÇÕES
// ==========================================================

import { neon } from "@neondatabase/serverless";

import {
    gerarPDFAfastamentoIntegral
} from "./gerar-pdf-afastamentointegral.js";

import {
    obterEmailGestaoPessoas
} from "./destinatarios-afastamento.js";

const sql = neon(
    process.env.VERCEL_ENV === "preview"
        ? process.env.DATABASE_URL_TESTE
        : process.env.DATABASE_URL
);

const remetente =
    "Sistema de Ferramentas IFC <nao-responda@concessoes.ifc.edu.br>";


// ==========================================================
// GERAÇÃO DO LINK DO TERMO DE COMPROMISSO
// ==========================================================

function gerarLinkTermo(token) {

    const appUrl = process.env.APP_URL;

    if (!appUrl || !token) {

        throw new Error(
            "Não foi possível gerar o link do Termo de Compromisso."
        );

    }

    const url = new URL(
        "/ferramentas/formularios/afastamento-integral/termo-compromisso.html",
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
// MODELO DO E-MAIL FINAL AO SERVIDOR
// ==========================================================

function modeloEmailFinal(linkTermo) {

    return `

        <h2>Conclusão das manifestações — Afastamento Integral</h2>

        <p>
            Foram concluídas as manifestações referentes
            à sua solicitação de Afastamento Integral.
        </p>

        <p>
            O requerimento consolidado, contendo os dados
            da solicitação e as manifestações da chefia
            imediata, da segunda instância e da CIS ou CPPD,
            encontra-se anexo a esta mensagem.
        </p>

        <h3>Termo de Compromisso</h3>

        <p>
            Para preencher o Termo de Compromisso,
            acesse o formulário eletrônico abaixo.
            Seus dados serão preenchidos automaticamente.
        </p>

        <p>
            <a href="${linkTermo}"
               style="display: inline-block;
                      padding: 12px 20px;
                      background-color: #176b3a;
                      color: #ffffff;
                      text-decoration: none;
                      border-radius: 5px;
                      font-weight: bold;">
                Preencher Termo de Compromisso
            </a>
        </p>

        <p>
            Após o preenchimento, providencie a documentação
            necessária para a instrução do processo de
            Afastamento Integral.
        </p>

        <p>
            As assinaturas deverão ser coletadas via SIPAC,
            conforme os procedimentos administrativos aplicáveis.
        </p>

        <p>
            <strong>Atenção:</strong>
            a conclusão das manifestações não representa
            a concessão do afastamento integral.
            O afastamento somente poderá ocorrer após
            a publicação do respectivo ato de concessão.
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
// MODELO DO E-MAIL À GESTÃO DE PESSOAS
// ==========================================================

function modeloEmailGestaoPessoas() {

    return `

        <h2>Conclusão das manifestações — Afastamento Integral</h2>

        <p>
            Foram concluídas as manifestações referentes
            à solicitação de Afastamento Integral.
        </p>

        <p>
            O requerimento consolidado, contendo os dados
            da solicitação e as manifestações da chefia
            imediata, da segunda instância e da CIS ou CPPD,
            segue anexo.
        </p>

        <p>
            O documento é encaminhado à unidade de
            Gestão de Pessoas para ciência e continuidade
            dos procedimentos administrativos.
        </p>

        <p>
           O documento consolidado e as orientações para
           preenchimento do Termo de Compromisso também
          são encaminhados ao servidor requerente.
        </p>

        <p>
            <strong>Atenção:</strong>
            este registro não representa a abertura do
            processo administrativo nem a concessão
            do afastamento integral.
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
// PROCESSAMENTO DO ENCERRAMENTO
// ==========================================================

export async function finalizarAfastamento(afastamentoId) {

    // Recuperar os dados oficiais armazenados no Neon

    const resultado = await sql`

        SELECT

            a.id,
            a.dados,
            a.manifestacoes,
            a.email_final_enviado_em,
            a.email_cgp_enviado_em,
            t.token

        FROM afastamentos a

        INNER JOIN afastamentos_tokens t
            ON t.afastamento_id = a.id

        WHERE a.id = ${afastamentoId}::uuid

            AND a.status = 'concluido'

            AND t.etapa = 'termo'

        LIMIT 1;

    `;

    if (resultado.length === 0) {

        throw new Error(
            "Requerimento consolidado não encontrado."
        );

    }

    const afastamento = resultado[0];


    // Verificar se ambos os e-mails já foram enviados

    if (
        afastamento.email_final_enviado_em &&
        afastamento.email_cgp_enviado_em
    ) {

        return {

            sucesso: true,
            jaEnviado: true

        };

    }


    // Identificar os destinatários

    const emailServidor = afastamento.dados.email;

    const emailCGP =
        obterEmailGestaoPessoas(afastamento.dados);

    const formatoEmail =
        /^[a-z0-9._%+-]+@ifc\.edu\.br$/i;

    if (
        typeof emailServidor !== "string" ||
        !formatoEmail.test(emailServidor)
    ) {

        throw new Error(
            "E-mail institucional do servidor inválido."
        );

    }


    // Gerar o documento consolidado

    const documento =
        await gerarPDFAfastamentoIntegral(

            afastamento.dados,

            afastamento.manifestacoes

        );


    // Função auxiliar de envio

    async function encaminharEmail(
        destinatario,
        assunto,
        conteudo,
        identificador
    ) {

        const resposta = await fetch(

            "https://api.resend.com/emails",

            {

                method: "POST",

                headers: {

                    Authorization:
                        `Bearer ${process.env.RESEND_API_KEY}`,

                    "Content-Type": "application/json",

                    "Idempotency-Key":
                        `afastamento-${afastamento.id}-${identificador}`

                },

                body: JSON.stringify({

                    from: remetente,

                    to: [destinatario],

                    subject: assunto,

                    html: conteudo,

                    attachments: [

                        {

                            filename: documento.nomeArquivo,

                            content: documento.pdfBase64

                        }

                    ]

                })

            }

        );

        if (!resposta.ok) {

            throw new Error(
                "Não foi possível encaminhar o e-mail."
            );

        }

    }


    const falhas = [];


    // ======================================================
    // ENVIO AO SERVIDOR
    // ======================================================

    if (!afastamento.email_final_enviado_em) {

        try {

            const linkTermo =
                gerarLinkTermo(afastamento.token);

            await encaminharEmail(

                emailServidor,

                "Conclusão das manifestações — Afastamento Integral",

                modeloEmailFinal(linkTermo),

                "final"

            );

            await sql`

                UPDATE afastamentos

                SET

                    email_final_enviado_em = CURRENT_TIMESTAMP,

                    atualizado_em = CURRENT_TIMESTAMP

                WHERE id = ${afastamento.id}::uuid;

            `;

        } catch (erro) {

            falhas.push("servidor");

        }

    }


    // ======================================================
    // ENVIO À CGP OU CONCESSÕES
    // ======================================================

    if (!afastamento.email_cgp_enviado_em) {

        try {

            await encaminharEmail(

                emailCGP,

                "Requerimento consolidado — Afastamento Integral",

                modeloEmailGestaoPessoas(),

                "final-cgp"

            );

            await sql`

                UPDATE afastamentos

                SET

                    email_cgp_enviado_em = CURRENT_TIMESTAMP,

                    atualizado_em = CURRENT_TIMESTAMP

                WHERE id = ${afastamento.id}::uuid;

            `;

        } catch (erro) {

            falhas.push("gestao-pessoas");

        }

    }


    // Verificar se algum encaminhamento ficou pendente

    if (falhas.length > 0) {

        throw new Error(
            "Existem encaminhamentos finais pendentes."
        );

    }


    return {

        sucesso: true,

        jaEnviado: false

    };

}