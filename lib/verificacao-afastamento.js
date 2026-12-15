// ==========================================================
// AFASTAMENTO INTEGRAL - VERIFICAÇÃO POR E-MAIL
// ==========================================================

import { neon } from "@neondatabase/serverless";

import {

    gerarCodigoVerificacao,
    gerarHashCodigo,
    gerarSessaoAutorizada,
    gerarHashSessao,
    compararHashes

} from "./autorizacao-afastamento.js";

import {

    obterEmailAutoridadeCompetente,
    obterEmailComissaoCompetente

} from "./destinatarios-afastamento.js";

const sql = neon(
    process.env.VERCEL_ENV === "preview"
        ? process.env.DATABASE_URL_TESTE
        : process.env.DATABASE_URL
);

const remetente =
    "Sistema de Ferramentas IFC <nao-responda@concessoes.ifc.edu.br>";


// ==========================================================
// IDENTIFICAÇÃO DO DESTINATÁRIO DA VERIFICAÇÃO
// ==========================================================

function obterEmailVerificacao(dados, etapa) {

    let email;

    switch (etapa) {

        case "chefia":

            email = dados["email-chefia"];
            break;

        case "direcao":

            email = obterEmailAutoridadeCompetente(dados);
            break;

        case "comissao":

            email = obterEmailComissaoCompetente(dados);
            break;

        case "termo":

            email = dados.email;
            break;

        default:

            throw new Error(
                "Etapa de verificação inválida."
            );

    }

    if (

        typeof email !== "string" ||

        !/^[a-z0-9._%+-]+@ifc\.edu\.br$/i.test(email)

    ) {

        throw new Error(
            "E-mail institucional inválido."
        );

    }

    return email;

}


// ==========================================================
// MODELO DO E-MAIL DE VERIFICAÇÃO
// ==========================================================

function modeloEmailVerificacao(codigo) {

    return `

        <h2>Verificação de acesso — Afastamento Integral</h2>

        <p>
            Foi solicitado um código de verificação para
            acesso ao formulário eletrônico de
            Afastamento Integral.
        </p>

        <p>
            Utilize o código abaixo para prosseguir:
        </p>

        <p style="
            font-size: 30px;
            font-weight: bold;
            letter-spacing: 6px;
            color: #176b3a;
        ">
            ${codigo}
        </p>

        <p>
            Este código é válido por 10 minutos
            e não deverá ser compartilhado.
        </p>

        <p>
            Caso não tenha solicitado este código,
            desconsidere esta mensagem.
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
// ENVIO DO CÓDIGO DE VERIFICAÇÃO
// ==========================================================

async function enviarCodigoVerificacao(email, codigo) {

    const resposta = await fetch(

        "https://api.resend.com/emails",

        {

            method: "POST",

            headers: {

                Authorization:
                    `Bearer ${process.env.RESEND_API_KEY}`,

                "Content-Type": "application/json"

            },

            body: JSON.stringify({

                from: remetente,

                to: [email],

                subject:
                    "Código de verificação — Afastamento Integral",

                html: modeloEmailVerificacao(codigo)

            })

        }

    );

    if (!resposta.ok) {

        throw new Error(
            "Não foi possível enviar o código de verificação."
        );

    }

}

// ==========================================================
// CONSULTA DO TOKEN PARA VERIFICAÇÃO
// ==========================================================

async function buscarTokenVerificacao(token) {

    const resultado = await sql`

        SELECT

            t.token,
            t.etapa,
            t.codigo_verificacao_hash,
            t.codigo_expira_em,
            t.codigo_enviado_em,
            t.tentativas_verificacao,
            a.dados

        FROM afastamentos_tokens t

        INNER JOIN afastamentos a
            ON a.id = t.afastamento_id

        WHERE t.token = ${token}::uuid

            AND t.utilizado = FALSE

            AND t.expira_em > CURRENT_TIMESTAMP

            AND (

                (t.etapa = 'chefia'
                    AND a.status = 'aguardando_chefia')

                OR

                (t.etapa = 'direcao'
                    AND a.status = 'aguardando_direcao')

                OR

                (t.etapa = 'comissao'
                    AND a.status = 'aguardando_comissao')

                OR

                (t.etapa = 'termo'
                    AND a.status = 'concluido'
                    AND a.termo_registrado_em IS NULL)

            )

        LIMIT 1;

    `;

    return resultado[0] || null;

}


// ==========================================================
// SOLICITAÇÃO DO CÓDIGO DE VERIFICAÇÃO
// ==========================================================

export async function solicitarCodigoVerificacao(token) {

    const registro =
        await buscarTokenVerificacao(token);

    if (!registro) {

        throw new Error(
            "Link inválido, expirado ou já utilizado."
        );

    }

    const email = obterEmailVerificacao(
        registro.dados,
        registro.etapa
    );

    const codigo = gerarCodigoVerificacao();

    const hash = gerarHashCodigo(token, codigo);


    // Registrar o código e limitar novas solicitações

    const resultado = await sql`

    UPDATE afastamentos_tokens

    SET

        codigo_verificacao_hash = ${hash},

        codigo_expira_em =
            CURRENT_TIMESTAMP + INTERVAL '10 minutes',

        codigo_enviado_em = CURRENT_TIMESTAMP,

        tentativas_verificacao = 0,

        total_codigos_solicitados = CASE

            WHEN inicio_janela_verificacao IS NULL

                OR inicio_janela_verificacao <=
                    CURRENT_TIMESTAMP - INTERVAL '1 hour'

            THEN 1

            ELSE total_codigos_solicitados + 1

        END,

        inicio_janela_verificacao = CASE

            WHEN inicio_janela_verificacao IS NULL

                OR inicio_janela_verificacao <=
                    CURRENT_TIMESTAMP - INTERVAL '1 hour'

            THEN CURRENT_TIMESTAMP

            ELSE inicio_janela_verificacao

        END

    WHERE token = ${token}::uuid

        AND utilizado = FALSE

        AND expira_em > CURRENT_TIMESTAMP

        AND (

            codigo_enviado_em IS NULL

            OR codigo_enviado_em <=
                CURRENT_TIMESTAMP - INTERVAL '60 seconds'

        )

        AND (

            inicio_janela_verificacao IS NULL

            OR inicio_janela_verificacao <=
                CURRENT_TIMESTAMP - INTERVAL '1 hour'

            OR total_codigos_solicitados < 10

        )

    RETURNING token;

`;

   if (resultado.length === 0) {

    throw new Error(
        "Intervalo mínimo ou limite de solicitações atingido. Aguarde antes de solicitar um novo código."
    );

}


    // Encaminhar o código ao destinatário institucional

    try {

        await enviarCodigoVerificacao(
            email,
            codigo
        );

    } catch (erro) {

        await sql`

            UPDATE afastamentos_tokens

            SET

                codigo_verificacao_hash = NULL,

                codigo_expira_em = NULL

            WHERE token = ${token}::uuid

                AND codigo_verificacao_hash = ${hash};

        `;

        throw new Error(
            "Não foi possível enviar o código. Tente novamente após um minuto."
        );

    }

    return {

        sucesso: true,

        mensagem:
            "Código de verificação encaminhado ao e-mail institucional responsável."

    };

}


// ==========================================================
// CONFIRMAÇÃO DO CÓDIGO DE VERIFICAÇÃO
// ==========================================================

export async function confirmarCodigoVerificacao(
    token,
    codigo
) {

    if (
        typeof codigo !== "string" ||
        !/^\d{6}$/.test(codigo)
    ) {

        throw new Error(
            "Informe um código válido de seis dígitos."
        );

    }

    const registro =
        await buscarTokenVerificacao(token);

    if (!registro) {

        throw new Error(
            "Link inválido, expirado ou já utilizado."
        );

    }


    // Registrar a tentativa de maneira atômica

    const tentativas = await sql`

        UPDATE afastamentos_tokens

        SET tentativas_verificacao =
            tentativas_verificacao + 1

        WHERE token = ${token}::uuid

            AND utilizado = FALSE

            AND expira_em > CURRENT_TIMESTAMP

            AND codigo_expira_em > CURRENT_TIMESTAMP

            AND codigo_verificacao_hash IS NOT NULL

            AND tentativas_verificacao < 5

        RETURNING codigo_verificacao_hash;

    `;

    if (tentativas.length === 0) {

        throw new Error(
            "Código expirado ou limite de tentativas atingido. Solicite um novo código."
        );

    }


    const hashInformado =
        gerarHashCodigo(token, codigo);

    const hashArmazenado =
        tentativas[0].codigo_verificacao_hash;


    if (!compararHashes(
        hashInformado,
        hashArmazenado
    )) {

        throw new Error(
            "Código de verificação incorreto."
        );

    }


    // Gerar a sessão autorizada

    const sessao = gerarSessaoAutorizada();

    const hashSessao =
        gerarHashSessao(token, sessao);


    // Invalidar o código e registrar a sessão

    const resultado = await sql`

        UPDATE afastamentos_tokens

        SET

            sessao_hash = ${hashSessao},

            sessao_expira_em =
                CURRENT_TIMESTAMP + INTERVAL '2 hours',

            codigo_verificacao_hash = NULL,

            codigo_expira_em = NULL

        WHERE token = ${token}::uuid

            AND utilizado = FALSE

            AND expira_em > CURRENT_TIMESTAMP

            AND codigo_expira_em > CURRENT_TIMESTAMP

            AND codigo_verificacao_hash = ${hashArmazenado}

        RETURNING token;

    `;

    if (resultado.length === 0) {

        throw new Error(
            "Não foi possível confirmar o código. Solicite um novo código."
        );

    }

    return {

        sucesso: true,

        mensagem: "Acesso autorizado.",

        sessao: sessao

    };

}


// ==========================================================
// VALIDAÇÃO DA SESSÃO AUTORIZADA
// ==========================================================

export async function validarSessaoAutorizada(
    token,
    sessao
) {

    if (
        typeof token !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(token)
    ) {

        return false;

    }

    if (
        typeof sessao !== "string" ||
        !/^[0-9a-f]{64}$/i.test(sessao)
    ) {

        return false;

    }

    const hashSessao =
        gerarHashSessao(token, sessao);

    const resultado = await sql`

        SELECT token

        FROM afastamentos_tokens

        WHERE token = ${token}::uuid

            AND utilizado = FALSE

            AND expira_em > CURRENT_TIMESTAMP

            AND sessao_expira_em > CURRENT_TIMESTAMP

            AND sessao_hash = ${hashSessao}

        LIMIT 1;

    `;

    return resultado.length > 0;

}