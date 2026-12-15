// ==========================================================
// AFASTAMENTO INTEGRAL - TERMO DE COMPROMISSO
// ==========================================================

import { neon } from "@neondatabase/serverless";

import { secoesTermo } from "../lib/ai-textos-termo.js";

import { validarSessaoAutorizada } from "../lib/verificacao-afastamento.js";

import { gerarHashSessao } from "../lib/autorizacao-afastamento.js";

const sql = neon(
    process.env.VERCEL_ENV === "preview"
        ? process.env.DATABASE_URL_TESTE
        : process.env.DATABASE_URL
);

// ==========================================================
// VALIDAÇÃO DO TOKEN
// ==========================================================

function tokenValido(token) {
  return (
    typeof token === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      token,
    )
  );
}

// ==========================================================
// CONSULTA DOS DADOS DO SERVIDOR
// ==========================================================

async function consultarTermo(req, res) {
  const { token } = req.query;

  if (!tokenValido(token)) {
    return res.status(400).json({
      sucesso: false,

      erro: "Link do Termo de Compromisso inválido.",
    });
  }

  const resultado = await sql`

        SELECT

            a.id,

            a.dados,

            a.termo_registrado_em

        FROM afastamentos a

        INNER JOIN afastamentos_tokens t
            ON t.afastamento_id = a.id

        WHERE t.token = ${token}::uuid

            AND t.etapa = 'termo'

            AND a.status = 'concluido'

            AND t.utilizado = FALSE

            AND a.termo_registrado_em IS NULL

            AND t.expira_em > CURRENT_TIMESTAMP

        LIMIT 1;

    `;

  if (resultado.length === 0) {
    return res.status(404).json({
      sucesso: false,

      erro: "Link inválido, expirado ou já utilizado.",
    });
  }

  const dados = resultado[0].dados;

  return res.status(200).json({
    sucesso: true,

    dados: dados,
  });
}

// ==========================================================
// VALIDAÇÃO DOS COMPROMISSOS DO TERMO
// ==========================================================

function validarCompromissosTermo(dadosServidor, dadosTermo) {
  const carreira = dadosServidor["tipo-cargo"];

  if (!["docente", "tae"].includes(carreira)) {
    throw new Error("Carreira do servidor não identificada.");
  }

  if (
    !dadosTermo ||
    !Array.isArray(dadosTermo.compromissos) ||
    dadosTermo["aceite-final"] !== "sim"
  ) {
    throw new Error("Confirme todos os compromissos e o aceite final.");
  }

  // Identificar os compromissos aplicáveis à carreira

  const obrigatorios = secoesTermo
    .flatMap((secao) => secao.compromissos)

    .filter(
      (item) =>
        item.id !== "aceite-final" &&
        (!item.somenteDocente || carreira === "docente"),
    )

    .map((item) => item.id);

  const informados = new Set(dadosTermo.compromissos);

  // Conferir todos os compromissos obrigatórios

  if (
    dadosTermo.compromissos.length !== obrigatorios.length ||
    informados.size !== obrigatorios.length ||
    !obrigatorios.every((id) => informados.has(id))
  ) {
    throw new Error(
      "Os compromissos informados estão incompletos ou inválidos.",
    );
  }

  // Retornar somente os dados validados

  return {
    compromissos: obrigatorios,

    "aceite-final": "sim",

    carreira: carreira,
  };
}

// ==========================================================
// REGISTRO DO TERMO DE COMPROMISSO
// ==========================================================

async function registrarTermo(req, res) {
  const { token, dados } = req.body || {};

  if (!tokenValido(token)) {
    return res.status(400).json({
      sucesso: false,

      erro: "Token inválido.",
    });
  }
  const hashSessaoRegistro = gerarHashSessao(
    token,

    req.headers["x-afastamento-sessao"],
  );

  // Recuperar o requerimento vinculado ao Termo

  const resultado = await sql`

        SELECT

            a.id,

            a.dados

        FROM afastamentos a

        INNER JOIN afastamentos_tokens t
            ON t.afastamento_id = a.id

        WHERE t.token = ${token}::uuid

            AND t.etapa = 'termo'

            AND t.utilizado = FALSE

            AND a.status = 'concluido'

            AND a.termo_registrado_em IS NULL

            AND t.expira_em > CURRENT_TIMESTAMP

            AND t.sessao_hash = ${hashSessaoRegistro}

            AND t.sessao_expira_em > CURRENT_TIMESTAMP

        LIMIT 1;

    `;

  if (resultado.length === 0) {
    return res.status(404).json({
      sucesso: false,

      erro: "Link inválido, expirado ou já utilizado.",
    });
  }

  const afastamento = resultado[0];

  let termoValidado;

  // Validar os compromissos no back-end

  try {
    termoValidado = validarCompromissosTermo(
      afastamento.dados,

      dados,
    );
  } catch (erro) {
    return res.status(400).json({
      sucesso: false,

      erro: erro.message,
    });
  }

  // Registrar o Termo e invalidar o token

  const registro = await sql`

        WITH termo_atualizado AS (

            UPDATE afastamentos a

            SET

                termo_compromisso =
                    ${JSON.stringify(termoValidado)}::jsonb,

                termo_registrado_em = CURRENT_TIMESTAMP,

                atualizado_em = CURRENT_TIMESTAMP

            WHERE a.id = ${afastamento.id}::uuid

                AND a.status = 'concluido'

                AND a.termo_registrado_em IS NULL

                AND EXISTS (

                    SELECT 1

                    FROM afastamentos_tokens t

                    WHERE t.token = ${token}::uuid

                        AND t.afastamento_id = a.id

                        AND t.etapa = 'termo'

                        AND t.utilizado = FALSE

                        AND t.expira_em > CURRENT_TIMESTAMP

                        AND t.sessao_hash = ${hashSessaoRegistro}

                        AND t.sessao_expira_em > CURRENT_TIMESTAMP

                        FOR UPDATE OF t

                )

            RETURNING id, termo_registrado_em

        ),

        token_utilizado AS (

            UPDATE afastamentos_tokens t

            SET

                utilizado = TRUE,

                utilizado_em = CURRENT_TIMESTAMP

            FROM termo_atualizado a

            WHERE t.token = ${token}::uuid

                AND t.afastamento_id = a.id

            RETURNING t.afastamento_id

        )

        SELECT

            a.id,

            a.termo_registrado_em

        FROM termo_atualizado a

        INNER JOIN token_utilizado t
            ON t.afastamento_id = a.id;

    `;

  if (registro.length === 0) {
    return res.status(409).json({
      sucesso: false,

      erro: "Este Termo já foi registrado ou não está mais disponível.",
    });
  }

  return res.status(200).json({
    sucesso: true,

    mensagem: "Termo de Compromisso registrado com sucesso.",

    registradoEm: registro[0].termo_registrado_em,
  });
}
// ==========================================================
// CONTROLE DAS REQUISIÇÕES
// ==========================================================

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  try {
    // ======================================================
    // VERIFICAÇÃO DA AUTORIZAÇÃO DE ACESSO
    // ======================================================

    if (["GET", "POST"].includes(req.method)) {
      const token = req.method === "GET" ? req.query?.token : req.body?.token;

      const sessao = req.headers["x-afastamento-sessao"];

      const acessoAutorizado = await validarSessaoAutorizada(token, sessao);

      if (!acessoAutorizado) {
        return res.status(401).json({
          sucesso: false,

          erro: "Verificação de acesso necessária ou sessão expirada.",
        });
      }
    }

    if (req.method === "GET") {
      return await consultarTermo(req, res);
    }

    if (req.method === "POST") {
      return await registrarTermo(req, res);
    }

    res.setHeader("Allow", "GET, POST");

    return res.status(405).json({
      sucesso: false,

      erro: "Método não permitido.",
    });
  } catch (erro) {
    console.error(
      "Erro no processamento do Termo:",
      erro.code || "Erro interno",
    );

    return res.status(500).json({
      sucesso: false,

      erro: "Não foi possível processar o Termo de Compromisso.",
    });
  }
}
