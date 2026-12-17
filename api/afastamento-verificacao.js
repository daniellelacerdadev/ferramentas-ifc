// ==========================================================
// AFASTAMENTO INTEGRAL - ENDPOINT DE VERIFICAÇÃO
// ==========================================================

import {

    solicitarCodigoVerificacao,
    confirmarCodigoVerificacao

} from "../lib/verificacao-afastamento.js";


// ==========================================================
// CONTROLE DAS REQUISIÇÕES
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


    const { token, acao, codigo } = req.body || {};


    // Validar o formato do token

    const formatoUUID =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (
        typeof token !== "string" ||
        !formatoUUID.test(token)
    ) {

        return res.status(400).json({

            sucesso: false,

            erro: "Link de acesso inválido."

        });

    }


    try {

        // Solicitar código de verificação

        if (acao === "solicitar") {

            const resultado =
                await solicitarCodigoVerificacao(token);

            return res.status(200).json(resultado);

        }


        // Confirmar código de verificação

        if (acao === "confirmar") {

            const resultado =
                await confirmarCodigoVerificacao(
                    token,
                    codigo
                );

            return res.status(200).json(resultado);

        }


        return res.status(400).json({

            sucesso: false,

            erro: "Ação de verificação inválida."

        });


    } catch (erro) {

       console.error("Falha na verificação de acesso:", {
    tipo: erro.name,
    codigo: erro.code || null,
    motivo: [
        "Link inválido, expirado ou já utilizado.",
        "Chave de segurança não configurada corretamente.",
        "Não foi possível enviar o código. Tente novamente após um minuto."
    ].includes(erro.message) ? erro.message : "Outra falha interna"
});

        return res.status(400).json({

            sucesso: false,

            erro:
                "Não foi possível concluir a verificação. " +
                "Confira o código ou aguarde antes de solicitar outro."

        });

    }

}