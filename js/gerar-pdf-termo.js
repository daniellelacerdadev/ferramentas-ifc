// ==========================================================
// GERADOR DE PDF - AFASTAMENTO INTEGRAL
// ==========================================================

async function gerarPDFTermoCompromisso(
    dados,
    dadosTermo
) {

    const { jsPDF } = window.jspdf;

    const pdf = new jsPDF({

        orientation: "portrait",

        unit: "mm",

        format: "a4"

    });


    // ======================================================
    // CONFIGURAÇÕES DO DOCUMENTO
    // ======================================================

    const larguraPagina = 210;

    const alturaPagina = 297;

    const margem = 18;

    const topoConteudo = 58;

    const limiteInferior = 268;

    const larguraTexto = larguraPagina - (margem * 2);


    let y = topoConteudo;

    

// ==========================================================
// CARREGAMENTO DAS IMAGENS INSTITUCIONAIS
// ==========================================================

function carregarImagem(src) {

    return new Promise((resolve, reject) => {

        const imagem = new Image();

        imagem.onload = () => resolve(imagem);

        imagem.onerror = () => reject(
            new Error(`Não foi possível carregar: ${src}`)
        );

        imagem.src = src;

    });

}


let logoGov = null;
let logoIfc = null;


try {

    logoGov = await carregarImagem(
        "../../../assets/logo_gov.png"
    );

} catch (erro) {

    console.warn("Erro ao carregar o logo do Governo.", erro);

}


try {

    logoIfc = await carregarImagem(
        "../../../assets/logo_ifc.png"
    );

} catch (erro) {

    console.warn("Erro ao carregar o logo do IFC.", erro);

}

// ==========================================================
// CABEÇALHO INSTITUCIONAL
// ==========================================================

function cabecalho() {

    if (logoGov) {

        pdf.addImage(
            logoGov,
            "PNG",
            55,
            8,
            100,
            25
        );

    }


    // Título do documento

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(12);
    pdf.setTextColor(30, 30, 30);

    pdf.text(
        "TERMO DE COMPROMISSO E RESPONSABILIDADE",
        larguraPagina / 2,
        39,
        {
            align: "center"
        }
    );


    // Fundamentação normativa

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(7.5);

    pdf.text(
        "(Art. 96-A da Lei nº 8.112/1990, Decreto nº 9.991/2019 e Resolução CONSUPER nº 35/2025)",
        larguraPagina / 2,
        45,
        {
            align: "center"
        }
    );


    // Linha separadora

    pdf.setDrawColor(41, 110, 56);
    pdf.setLineWidth(0.4);

    pdf.line(
        margem,
        51,
        larguraPagina - margem,
        51
    );

}

// ==========================================================
// RODAPÉ INSTITUCIONAL
// ==========================================================

function rodape(pagina, totalPaginas) {

    // Linha separadora

    pdf.setDrawColor(180, 180, 180);
    pdf.setLineWidth(0.25);

    pdf.line(
        margem,
        272,
        larguraPagina - margem,
        272
    );


    // Logo institucional

    if (logoIfc) {

        pdf.addImage(
            logoIfc,
            "PNG",
            margem,
            275,
            25,
            10
        );

    }


    // Identificação do documento

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(6.5);
    pdf.setTextColor(90, 90, 90);

    pdf.text(
        "Documento gerado eletronicamente pelo Sistema de Ferramentas IFC",
        larguraPagina / 2,
        276,
        {
            align: "center"
        }
    );

    pdf.text(
        "Instituto Federal Catarinense – Reitoria",
        larguraPagina / 2,
        280,
        {
            align: "center"
        }
    );

    pdf.text(
        "Rua das Missões, 100 – Ponta Aguda – Blumenau/SC",
        larguraPagina / 2,
        284,
        {
            align: "center"
        }
    );


    // Numeração das páginas

    pdf.setFontSize(7);

    pdf.text(
       `Termo de Compromisso • Página ${pagina} de ${totalPaginas}`,
        larguraPagina / 2,
        288,
        {
            align: "center"
        }
    );

}

// ==========================================================
// CONTROLE DE PAGINAÇÃO
// ==========================================================

function novaPagina() {

    pdf.addPage();

    cabecalho();

    y = topoConteudo;

}


function garantirEspaco(alturaNecessaria) {

    if (y + alturaNecessaria > limiteInferior) {

        novaPagina();

    }

}

// ==========================================================
// FORMATAÇÃO PADRÃO DOS TEXTOS
// ==========================================================

function configurarTexto(
    tamanho = 10,
    estilo = "normal"
) {

    pdf.setFont("helvetica", estilo);

    pdf.setFontSize(tamanho);

    pdf.setTextColor(30, 30, 30);

}

// ==========================================================
// TEXTO COM QUEBRA AUTOMÁTICA DE LINHAS E PÁGINAS
// ==========================================================

function escreverTexto(texto, opcoes = {}) {

    const {
        tamanho = 10,
        estilo = "normal",
        alturaLinha = 5,
        recuo = 0,
        espacoDepois = 3
    } = opcoes;


    configurarTexto(tamanho, estilo);


    const conteudo = String(texto ?? "");

    const larguraDisponivel = larguraTexto - recuo;


    const linhas = pdf.splitTextToSize(
        conteudo,
        larguraDisponivel
    );


    linhas.forEach(function (linha) {

        garantirEspaco(alturaLinha);


        // Restaurar a formatação após eventual
        // inserção de uma nova página

        configurarTexto(tamanho, estilo);


        pdf.text(
            linha,
            margem + recuo,
            y
        );


        y += alturaLinha;

    });


    y += espacoDepois;

}

// ==========================================================
// TÍTULOS DAS SEÇÕES
// ==========================================================


function tituloSecao(titulo, alturaProximoBloco = 11) {

    configurarTexto(10, "bold");


    const linhas = pdf.splitTextToSize(
        titulo,
        larguraTexto - 6
    );


    const alturaFaixa = Math.max(
        9,
        linhas.length * 4.5 + 4
    );


    garantirEspaco(
    alturaFaixa + 2 + alturaProximoBloco
);


    pdf.setFillColor(232, 245, 233);

    pdf.setDrawColor(41, 110, 56);

    pdf.setLineWidth(0.2);


    pdf.roundedRect(
        margem,
        y - 4,
        larguraTexto,
        alturaFaixa,
        1,
        1,
        "FD"
    );


    configurarTexto(10, "bold");

    pdf.setTextColor(41, 110, 56);


    linhas.forEach(function (linha, indice) {

        pdf.text(
            linha,
            margem + 3,
            y + 2 + indice * 4.5
        );

    });


    y += alturaFaixa + 2;

}

// ==========================================================
// CAMPOS SIMPLES
// ==========================================================

function campoSimples(rotulo, valor) {

    const conteudo = String(valor ?? "").trim() || "—";

    configurarTexto(9, "bold");

    const linhasRotulo = pdf.splitTextToSize(
        rotulo,
        larguraTexto
    );

    const alturaMinima =
        linhasRotulo.length * 4 + 4.5 + 2;

    garantirEspaco(alturaMinima);


    // Rótulo do campo

    escreverTexto(rotulo, {

        tamanho: 9,
        estilo: "bold",
        alturaLinha: 4,
        espacoDepois: 0

    });


    // Valor informado

   escreverTexto(conteudo, {

    tamanho: 10,
    alturaLinha: 4.5,
    espacoDepois: 2

 });

}

// ==========================================================
// CAMPOS LADO A LADO
// ==========================================================

function camposLadoALado(
    rotulo1,
    valor1,
    rotulo2,
    valor2
) {

    const espacoColunas = 8;

    const larguraColuna =
        (larguraTexto - espacoColunas) / 2;


    const x1 = margem;

    const x2 = margem + larguraColuna + espacoColunas;


    const conteudo1 = String(valor1 ?? "").trim() || "—";

    const conteudo2 = String(valor2 ?? "").trim() || "—";


    // Calcular as linhas dos rótulos

    configurarTexto(9, "bold");

    const linhasRotulo1 = pdf.splitTextToSize(
        rotulo1,
        larguraColuna
    );

    const linhasRotulo2 = pdf.splitTextToSize(
        rotulo2,
        larguraColuna
    );


    // Calcular as linhas dos valores

    configurarTexto(10, "normal");

    const linhasValor1 = pdf.splitTextToSize(
        conteudo1,
        larguraColuna
    );

    const linhasValor2 = pdf.splitTextToSize(
        conteudo2,
        larguraColuna
    );


    // Calcular a altura necessária

    const alturaRotulos = Math.max(
        linhasRotulo1.length,
        linhasRotulo2.length
    ) * 4;


    const alturaValores = Math.max(
        linhasValor1.length,
        linhasValor2.length
    ) * 5;


    const alturaTotal = alturaRotulos + alturaValores + 2;


    // Caso o bloco seja maior que uma página,
    // apresentar os campos separadamente

    if (alturaTotal > limiteInferior - topoConteudo) {

        campoSimples(rotulo1, conteudo1);

        campoSimples(rotulo2, conteudo2);

        return;

    }


    garantirEspaco(alturaTotal);


    // Escrever os rótulos

    configurarTexto(9, "bold");

    linhasRotulo1.forEach(function (linha, indice) {

        pdf.text(linha, x1, y + indice * 4);

    });

    linhasRotulo2.forEach(function (linha, indice) {

        pdf.text(linha, x2, y + indice * 4);

    });


    // Escrever os valores

    configurarTexto(10, "normal");

    const yValores = y + alturaRotulos;


    linhasValor1.forEach(function (linha, indice) {

        pdf.text(linha, x1, yValores + indice * 5);

    });

    linhasValor2.forEach(function (linha, indice) {

        pdf.text(linha, x2, yValores + indice * 5);

    });


    // Atualizar a posição vertical

    y += alturaTotal;

}


// ==========================================================
// FORMATAÇÃO DE DATAS PARA O PDF
// ==========================================================

function formatarDataPDF(valor) {

    if (!valor) return "—";

    const partes = String(valor).split("-");

    if (partes.length !== 3) return "—";

    const [ano, mes, dia] = partes;

    return `${dia}/${mes}/${ano}`;

}

// ==========================================================
// CHECKBOXES DOS COMPROMISSOS
// ==========================================================

function compromissoPDF(
    texto,
    marcado,
    destaque = false
) {

    const estilo = destaque ? "bold" : "normal";

    const alturaLinha = 5;

    const recuo = 7;

    const espacoDepois = 3;


    configurarTexto(10, estilo);


    const linhas = pdf.splitTextToSize(
        texto,
        larguraTexto - recuo
    );


    const alturaTotal =
        linhas.length * alturaLinha + espacoDepois;


    // Manter o compromisso inteiro na mesma página,
    // sempre que seu tamanho permitir.

    if (alturaTotal <= limiteInferior - topoConteudo) {

        garantirEspaco(alturaTotal);

    } else {

        garantirEspaco(12);

    }


    // Desenhar o quadradinho

    pdf.setDrawColor(41, 110, 56);

    pdf.setLineWidth(0.3);

    pdf.rect(margem, y - 3, 3.5, 3.5);


    // Registrar a marcação do compromisso

    if (marcado) {

        pdf.setDrawColor(41, 110, 56);

        pdf.setLineWidth(0.5);

        pdf.line(
            margem + 0.7,
            y - 1.2,
            margem + 1.5,
            y - 0.3
        );

        pdf.line(
            margem + 1.5,
            y - 0.3,
            margem + 2.9,
            y - 2.4
        );

    }


    // Escrever o compromisso

    escreverTexto(texto, {

        tamanho: 10,
        estilo: estilo,
        alturaLinha: alturaLinha,
        recuo: recuo,
        espacoDepois: espacoDepois

    });

}

// ==========================================================
// VALIDAÇÃO DOS DADOS PARA GERAÇÃO DO TERMO
// ==========================================================

function validarDadosTermoPDF() {

    const tipoCargo = dados["tipo-cargo"];

    if (!["docente", "tae"].includes(tipoCargo)) {

        throw new Error(
            "Carreira do servidor não identificada."
        );

    }

    if (!Array.isArray(dadosTermo?.compromissos)) {

        throw new Error(
            "Compromissos do servidor não identificados."
        );

    }

    const compromissosObrigatorios = secoesTermo
        .flatMap(secao => secao.compromissos)
        .filter(item =>

            item.id !== "aceite-final" &&

            (!item.somenteDocente || tipoCargo === "docente")

        )
        .map(item => item.id);

    const confirmados = new Set(
        dadosTermo.compromissos
    );

    const compromissosValidos =

        confirmados.size === compromissosObrigatorios.length &&

        dadosTermo.compromissos.length === confirmados.size &&

        compromissosObrigatorios.every(
            id => confirmados.has(id)
        );

    if (!compromissosValidos) {

        throw new Error(
            "Os compromissos confirmados não correspondem aos compromissos obrigatórios."
        );

    }

    if (dadosTermo["aceite-final"] !== "sim") {

        throw new Error(
            "A declaração final de ciência e aceite não foi confirmada."
        );

    }

}
// ==========================================================
// DECLARAÇÃO INTRODUTÓRIA DO TERMO DE COMPROMISSO
// ==========================================================

function gerarIntroducaoTermo() {

    const cargo = dados["tipo-cargo"] === "docente"
        ? "Professor EBTT"
        : dados.cargo;

    const texto =

        `Pelo presente TERMO DE COMPROMISSO E RESPONSABILIDADE, ` +
        `eu, ${dados.nome}, abaixo-assinado(a), pertencente ao quadro ` +
        `de servidores efetivos do Instituto Federal Catarinense (IFC), ` +
        `ocupante do cargo de ${cargo}, matrícula SIAPE nº ${dados.matricula}, ` +
        `CPF nº ${dados.cpf}, com ingresso no IFC em ` +
        `${formatarDataPDF(dados["data-ifc"])}, ` +
        `lotado(a) no ${nomesUnidadesTermo[dados.lotacao]}, ` +
        `localizado(a) no ${nomesUnidadesTermo[dados.exercicio]}, ` +
        `considerando a minha solicitação de afastamento integral ` +
        `no período de ${formatarDataPDF(dados["data-inicio"])} ` +
        `a ${formatarDataPDF(dados["data-fim"])}, ` +
        `totalizando ${dados.periodo} dias, ` +
        `para cursar programa de pós-graduação stricto sensu em ` +
        `${dados["nome-pos"]}, em nível de ${nomesNiveisTermo[dados.nivel]}, ` +
        `na instituição de ensino superior denominada ${dados.instituicao}, ` +
        `com sede em ${dados.local}, assumo, voluntariamente, ` +
        `o compromisso de respeitar o disposto na Lei nº 8.112/1990, ` +
        `no Decreto nº 9.991/2019 (alterado pelo Decreto nº 10.506/2020) ` +
        `e na Resolução nº 35/2025 – CONSUPER/IFC, ` +
        `bem como cumprir os seguintes termos:`;

    escreverTexto(texto, {

        tamanho: 10,
        alturaLinha: 5,
        espacoDepois: 8

    });

}

// ==========================================================
// MONTAGEM DO TEXTO DOS COMPROMISSOS
// ==========================================================

function montarTextoCompromisso(item) {

    let texto = `${item.numero} – ${item.texto}`;

    if (item.alineas?.length > 0) {

        item.alineas.forEach(function (alinea, indice) {

            const letra = String.fromCharCode(97 + indice);

            texto += `\n${letra}) ${alinea}`;

        });

    }

    return texto;

}

// ==========================================================
// CÁLCULO DA ALTURA DOS COMPROMISSOS
// ==========================================================

function calcularAlturaCompromisso(texto, destaque = false) {

    const estilo = destaque ? "bold" : "normal";

    configurarTexto(10, estilo);

    const linhas = pdf.splitTextToSize(
        texto,
        larguraTexto - 7
    );

    return linhas.length * 5 + 3;

}
// ==========================================================
// GERAÇÃO DAS SEÇÕES DO TERMO DE COMPROMISSO
// ==========================================================

function gerarSecoesTermo() {

    const compromissosConfirmados = new Set(
        dadosTermo.compromissos
    );

    const servidorDocente =
        dados["tipo-cargo"] === "docente";

    secoesTermo.forEach(function (secao) {

        // Calcular a altura do primeiro compromisso

        const primeiroItem = secao.compromissos[0];

        const textoPrimeiroItem =
            primeiroItem.somenteDocente && !servidorDocente

                ? `${primeiroItem.numero} – Não se aplica à carreira do servidor.`

                : montarTextoCompromisso(primeiroItem);

        const alturaPrimeiroItem = calcularAlturaCompromisso(
            textoPrimeiroItem,
            primeiroItem.id === "aceite-final"
        );

        // Manter o título junto ao primeiro compromisso

        tituloSecao(
            secao.titulo,
            alturaPrimeiroItem
        );

        secao.compromissos.forEach(function (item) {

            // Compromissos não aplicáveis aos TAEs

            if (item.somenteDocente && !servidorDocente) {

                escreverTexto(
                    `${item.numero} – Não se aplica à carreira do servidor.`,
                    {
                        tamanho: 10,
                        recuo: 7,
                        espacoDepois: 3
                    }
                );

                return;

            }

            // Identificar a confirmação do compromisso

            const marcado = item.id === "aceite-final"
                ? dadosTermo["aceite-final"] === "sim"
                : compromissosConfirmados.has(item.id);

            // Montar o texto do compromisso

            const texto = montarTextoCompromisso(item);

            compromissoPDF(
                texto,
                marcado,
                item.id === "aceite-final"
            );

        });

    });

}

// ==========================================================
// GERAÇÃO DO DOCUMENTO
// ==========================================================

validarDadosTermoPDF();

cabecalho();

gerarIntroducaoTermo();

gerarSecoesTermo();

garantirEspaco(25);

escreverTexto(

    "Este Termo de Compromisso e Responsabilidade deverá ser assinado eletronicamente pelo(a) servidor(a) requerente, via SIPAC, quando da instrução do processo administrativo.",

    {
        tamanho: 9,
        estilo: "bold",
        alturaLinha: 4.5,
        espacoDepois: 5
    }

);


// ==========================================================
// INSERÇÃO DOS RODAPÉS E PAGINAÇÃO
// ==========================================================

const totalPaginas = pdf.getNumberOfPages();

for (let pagina = 1; pagina <= totalPaginas; pagina++) {

    pdf.setPage(pagina);

    rodape(pagina, totalPaginas);

}


// ==========================================================
// IDENTIFICAÇÃO DO ARQUIVO
// ==========================================================

const nomeServidor = dados.nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

const nomeArquivo =
    `Termo_Compromisso_Afastamento_Integral_${nomeServidor}.pdf`;

const pdfBase64 = pdf
    .output("datauristring")
    .split(",")[1];

return {

    nomeArquivo,
    pdfBase64

};

}
