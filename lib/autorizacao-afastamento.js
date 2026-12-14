// ==========================================================
// AFASTAMENTO INTEGRAL - SEGURANÇA E AUTORIZAÇÃO
// ==========================================================

import {
    randomInt,
    randomBytes,
    createHmac,
    timingSafeEqual
} from "node:crypto";


// ==========================================================
// CHAVE PRIVADA DE SEGURANÇA
// ==========================================================

function obterChaveSeguranca() {

    const chave =
        process.env.AFASTAMENTO_AUTH_SECRET;

    if (!chave || !/^[0-9a-f]{64}$/i.test(chave)) {

        throw new Error(
            "Chave de segurança não configurada corretamente."
        );

    }

    return Buffer.from(chave, "hex");

}


// ==========================================================
// GERAÇÃO DO CÓDIGO DE VERIFICAÇÃO
// ==========================================================

export function gerarCodigoVerificacao() {

    return randomInt(0, 1000000)
        .toString()
        .padStart(6, "0");

}


// ==========================================================
// PROTEÇÃO DO CÓDIGO DE VERIFICAÇÃO
// ==========================================================

export function gerarHashCodigo(token, codigo) {

    return createHmac(
        "sha256",
        obterChaveSeguranca()
    )

        .update(`codigo:${token}:${codigo}`)

        .digest("hex");

}


// ==========================================================
// GERAÇÃO DA SESSÃO AUTORIZADA
// ==========================================================

export function gerarSessaoAutorizada() {

    return randomBytes(32)
        .toString("hex");

}


// ==========================================================
// PROTEÇÃO DA SESSÃO
// ==========================================================

export function gerarHashSessao(token, sessao) {

    return createHmac(
        "sha256",
        obterChaveSeguranca()
    )

        .update(`sessao:${token}:${sessao}`)

        .digest("hex");

}


// ==========================================================
// COMPARAÇÃO SEGURA DOS HASHES
// ==========================================================

export function compararHashes(hashA, hashB) {

    if (

        typeof hashA !== "string" ||

        typeof hashB !== "string" ||

        !/^[0-9a-f]{64}$/i.test(hashA) ||

        !/^[0-9a-f]{64}$/i.test(hashB)

    ) {

        return false;

    }

    return timingSafeEqual(

        Buffer.from(hashA, "hex"),

        Buffer.from(hashB, "hex")

    );

}