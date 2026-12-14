// ==========================================================
// GERADOR DE PDF - AFASTAMENTO INTEGRAL
// ==========================================================

async function gerarPDFAfastamentoIntegral(
    dados,
    manifestacoes = null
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

    const documentoConsolidado = manifestacoes !== null;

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
        "REQUERIMENTO PARA AFASTAMENTO INTEGRAL",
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
        `Afastamento Integral • Página ${pagina} de ${totalPaginas}`,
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


function tituloSecao(titulo) {

    configurarTexto(10, "bold");


    const linhas = pdf.splitTextToSize(
        titulo,
        larguraTexto - 6
    );


    const alturaFaixa = Math.max(
        9,
        linhas.length * 4.5 + 4
    );


    garantirEspaco(alturaFaixa + 13);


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
// CÁLCULO DA ALTURA DOS BLOCOS DE MANIFESTAÇÃO
// ==========================================================

function calcularAlturaCampoSimples(rotulo, valor) {

    const conteudo = String(valor ?? "").trim() || "—";

    configurarTexto(9, "bold");

    const linhasRotulo = pdf.splitTextToSize(
        rotulo,
        larguraTexto
    );

    configurarTexto(10, "normal");

    const linhasValor = pdf.splitTextToSize(
        conteudo,
        larguraTexto
    );

    return (
        linhasRotulo.length * 4
        + linhasValor.length * 4.5
        + 2
    );

}


function calcularAlturaCamposLadoALado(
    rotulo1,
    valor1,
    rotulo2,
    valor2
) {

    const larguraColuna = (larguraTexto - 8) / 2;

    configurarTexto(9, "bold");

    const alturaRotulos = Math.max(
        pdf.splitTextToSize(rotulo1, larguraColuna).length,
        pdf.splitTextToSize(rotulo2, larguraColuna).length
    ) * 4;

    configurarTexto(10, "normal");

    const alturaValores = Math.max(
        pdf.splitTextToSize(
            String(valor1 ?? "").trim() || "—",
            larguraColuna
        ).length,

        pdf.splitTextToSize(
            String(valor2 ?? "").trim() || "—",
            larguraColuna
        ).length
    ) * 5;

    return alturaRotulos + alturaValores + 2;

}

// ==========================================================
// BLOCO COMPLETO DE MANIFESTAÇÃO
// ==========================================================

function blocoManifestacaoPDF({
    titulo,
    manifestacao,
    rotuloObservacao,
    observacao,
    rotuloResponsavel,
    responsavel,
    rotuloData,
    data
}) {

    configurarTexto(10, "bold");

    const linhasTitulo = pdf.splitTextToSize(
        titulo,
        larguraTexto - 6
    );

    const alturaTitulo = Math.max(
        9,
        linhasTitulo.length * 4.5 + 4
    ) + 2;


    const alturaManifestacao = calcularAlturaCampoSimples(
        "Manifestação:",
        manifestacao
    );


    const alturaObservacao = calcularAlturaCampoSimples(
        rotuloObservacao,
        observacao
    );


    const alturaIdentificacao = calcularAlturaCamposLadoALado(
        rotuloResponsavel,
        responsavel,
        rotuloData,
        data
    );


    const alturaTotal =
        alturaTitulo
        + alturaManifestacao
        + alturaObservacao
        + alturaIdentificacao;


    // Manter o bloco inteiro na mesma página,
    // sempre que seu tamanho permitir.

    if (alturaTotal <= limiteInferior - topoConteudo) {

        garantirEspaco(alturaTotal);

    }


    // Gerar o conteúdo da manifestação.

    tituloSecao(titulo);

    campoSimples(
        "Manifestação:",
        manifestacao
    );

    campoSimples(
        rotuloObservacao,
        observacao
    );

    camposLadoALado(
        rotuloResponsavel,
        responsavel,
        rotuloData,
        data
    );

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
// CONVERSÃO DOS VALORES PARA APRESENTAÇÃO NO PDF
// ==========================================================

const nomesCarreiras = {

    docente: "Professor EBTT",

    tae: "Técnico Administrativo da Educação - TAE"

};


const nomesNiveis = {

    mestrado: "Mestrado",

    doutorado: "Doutorado",

    posdoutorado: "Pós-Doutorado"

};


const respostasSimNao = {

    sim: "Sim",

    nao: "Não"

};

const respostasManifestacao = {

    sim: "De acordo com a solicitação",

    nao: "Não estou de acordo com a solicitação"

};


function obterTextoPDF(valor, dicionario) {

    if (!valor) return "—";

    return Object.hasOwn(dicionario, valor)
        ? dicionario[valor]
        : "Não identificado";

}

const nomesUnidades = {

    "abelardo-luz": "Campus Abelardo Luz",

    "araquari": "Campus Araquari",

    "blumenau": "Campus Blumenau",

    "brusque": "Campus Brusque",

    "camboriu": "Campus Camboriú",

    "concordia": "Campus Concórdia",

    "fraiburgo": "Campus Fraiburgo",

    "ibirama": "Campus Ibirama",

    "luzerna": "Campus Luzerna",

    "rio-do-sul": "Campus Rio do Sul",

    "sao-bento": "Campus São Bento do Sul",

    "sao-francisco": "Campus São Francisco do Sul",

    "santa-rosa": "Campus Santa Rosa do Sul",

    "sombrio": "Campus Sombrio",

    "videira": "Campus Videira",

    "reitoria": "Reitoria Administrativa"

};


const nomesUnidadesAdministrativas = {

    gabinete: "Gabinete do Reitor e demais setores vinculados",

    auditoria: "Auditoria Interna",

    corregedoria: "Corregedoria",

    procuradoria: "Procuradoria Federal",

    proad: "Pró-Reitoria de Administração – PROAD",

    proen: "Pró-Reitoria de Ensino – PROEN",

    progeti: "Pró-Reitoria de Governança, Engenharia, Tecnologia e Ingresso – PROGETI",

    propessoas: "Pró-Reitoria de Desenvolvimento, Inclusão, Diversidade e Assistência à Pessoa – PROPessoas",

    proeppi: "Pró-Reitoria de Extensão, Pesquisa, Pós-Graduação e Inovação – PROEPPI"

};

// ==========================================================
// SEÇÃO I - DADOS PESSOAIS E FUNCIONAIS
// ==========================================================

function secaoDadosPessoais() {

    tituloSecao(
        "I – DADOS PESSOAIS E FUNCIONAIS DO(A) REQUERENTE"
    );


    campoSimples(
        "Nome completo:",
        dados.nome
    );


    // Cargo específico do servidor TAE

   if (dados["tipo-cargo"] === "tae") {

    camposLadoALado(
        "Carreira:",
        obterTextoPDF(
            dados["tipo-cargo"],
            nomesCarreiras
        ),
        "Cargo:",
        dados.cargo
    );

} else {

    campoSimples(
        "Carreira:",
        obterTextoPDF(
            dados["tipo-cargo"],
            nomesCarreiras
        )
    );

}


    camposLadoALado(
        "Matrícula SIAPE:",
        dados.matricula,
        "CPF:",
        dados.cpf
    );


    campoSimples(
        "E-mail institucional:",
        dados.email
    );


    camposLadoALado(
        "Unidade de lotação:",
        obterTextoPDF(
            dados.lotacao,
            nomesUnidades
        ),
        "Unidade de exercício:",
        obterTextoPDF(
            dados.exercicio,
            nomesUnidades
        )
    );


    // Unidade administrativa da Reitoria

    if (dados.exercicio === "reitoria") {

        campoSimples(
            "Unidade administrativa:",
            obterTextoPDF(
                dados.unidadm,
                nomesUnidadesAdministrativas
            )
        );

    }


    camposLadoALado(
        "Nome da chefia imediata:",
        dados.chefia,
        "E-mail institucional da chefia imediata:",
        dados["email-chefia"]
    );


    camposLadoALado(
        "Data de exercício no serviço público:",
        formatarDataPDF(dados.data),
        "Data de ingresso no IFC:",
        formatarDataPDF(dados["data-ifc"])
    );


    campoSimples(
        "Recebe auxílio-transporte?",
        obterTextoPDF(
            dados["auxilio-transporte"],
            respostasSimNao
        )
    );

    // Licença capacitação anterior

    if (dados["licenca-anterior"] === "sim") {

    garantirEspaco(30);

}

campoSimples(
    "Usufruiu de licença capacitação nos últimos 2 anos?",
    obterTextoPDF(
        dados["licenca-anterior"],
        respostasSimNao
    )
);


if (dados["licenca-anterior"] === "sim") {

    campoSimples(
        "Data de término da licença capacitação:",
        formatarDataPDF(dados["data-fim-lc"])
    );

}


// Afastamento integral anterior

if (dados["afastamento-anterior"] === "sim") {

    garantirEspaco(30);

}

campoSimples(
    "Usufruiu de afastamento integral anteriormente?",
    obterTextoPDF(
        dados["afastamento-anterior"],
        respostasSimNao
    )
);


if (dados["afastamento-anterior"] === "sim") {

    camposLadoALado(
        "Data de início do afastamento anterior:",
        formatarDataPDF(dados["data-inicio-afast-anterior"]),
        "Data de término do afastamento anterior:",
        formatarDataPDF(dados["data-fim-afast-anterior"])
    );

}


// Licença para tratar de interesses particulares

if (dados["licenca-particular"] === "sim") {

    garantirEspaco(35);

}

campoSimples(
    "Usufruiu de Licença para tratar de interesses particulares anteriormente?",
    obterTextoPDF(
        dados["licenca-particular"],
        respostasSimNao
    )
);


if (dados["licenca-particular"] === "sim") {

    campoSimples(
        "Data de término da licença para tratar de interesses particulares:",
        formatarDataPDF(dados["data-fim-lip"])
    );

}

}

// ==========================================================
// SEÇÃO II - DADOS DO AFASTAMENTO INTEGRAL
// ==========================================================

function secaoDadosAfastamento() {

    tituloSecao(
        "II – DADOS DO AFASTAMENTO INTEGRAL"
    );


    escreverTexto(
        "Vem requerer, com base no art. 96-A da Lei nº 8.112/1990, no Decreto nº 9.991, de 28/08/2019 e na Resolução nº 35/2025, Afastamento para Pós-graduação stricto sensu ou Pós-doutorado, para o:",
        {
            tamanho: 10,
            alturaLinha: 5,
            espacoDepois: 5
        }
    );


    campoSimples(
        "Nível:",
        obterTextoPDF(
            dados.nivel,
            nomesNiveis
        )
    );


    campoSimples(
        "Pós-Graduação em:",
        dados["nome-pos"]
    );


    campoSimples(
        "Instituição:",
        dados.instituicao
    );


    camposLadoALado(
        "Data de início do afastamento:",
        formatarDataPDF(dados["data-inicio"]),
        "Data de término do afastamento:",
        formatarDataPDF(dados["data-fim"])
    );


    camposLadoALado(
        "Duração total em dias:",
        dados.periodo,
        "Cidade/UF/País:",
        dados.local
    );


    campoSimples(
        "Data de início previsto ou efetivo da pós-graduação:",
        formatarDataPDF(dados["inicio-pos"])
    );

}

// ==========================================================
// SEÇÃO III - DECLARAÇÃO E JUSTIFICATIVA
// ==========================================================

function secaoDeclaracao() {

    tituloSecao(
        "III – DECLARAÇÃO"
    );


    escreverTexto(
        "Nos Termos da INSTRUÇÃO NORMATIVA SGP-ENAP/SEDGG/ME Nº 21, DE 1º DE FEVEREIRO DE 2021, declaro que o afastamento de que trata esta solicitação inviabiliza o cumprimento de minha jornada semanal de trabalho:",
        {
            tamanho: 10,
            alturaLinha: 5,
            espacoDepois: 3
        }
    );


    escreverTexto(
        obterTextoPDF(
            dados.declaracao,
            respostasSimNao
        ),
        {
            tamanho: 10,
            estilo: "bold",
            espacoDepois: 5
        }
    );


    campoSimples(
        "Justificativa:",
        dados["justif-servidor"]
    );

}

// ==========================================================
// SEÇÃO IV - COMPROMISSOS DO REQUERENTE
// ==========================================================

function secaoCompromissos() {

    tituloSecao(
        "IV – COMPROMISSOS DO(A) REQUERENTE QUANTO AO AFASTAMENTO INTEGRAL"
    );


    const compromissosMarcados = Array.isArray(dados.validacao)
        ? dados.validacao
        : [];


    const compromissos = [

        {
            valor: "portaria",

            texto: "Estou ciente das normas que regem o afastamento integral, inclusive quanto à obrigatoriedade de aguardar em exercício a autorização do afastamento, que ocorrerá a partir da data do respectivo ato de concessão (Portaria)"
        },

        {
            valor: "transporte",

            texto: "Estou ciente que, caso eu seja beneficiário de auxílio transporte, deverei cancelar via SouGov antes do meu afastamento, encaminhando o comprovante de cancelamento à CGP do meu Campus ou Coordenação de Concessões (Reitoria) sob pena de reposição ao erário dos valores recebidos após o início do afastamento."
        },

        {
            valor: "fgcd",

            texto: "Estou ciente que, caso eu exerça Função Gratificada ou Cargo de Direção, deverei ser dispensado ou exonerado antes de solicitar o afastamento à CGP/Concessões."
        },

        {
            valor: "pedagio",

            texto: "Terei que permanecer pelo mesmo tempo do afastamento em exercício, a contar do término do afastamento integral, assim como para novo afastamento integral para participar de programa de pós-graduação stricto sensu, nos termos da legislação e normativas vigentes à época da análise e concessão.",

            destaque: true
        },

        {
            valor: "custos",

            texto: "Os custos diretos ou indiretos com inscrição, deslocamento, hospedagem e realização da pós-graduação são de minha total responsabilidade."
        },

        {
            valor: "falsidade",

            texto: "Estou ciente de que a falsidade nas informações constantes deste documento implicará nas penalidades cabíveis de acordo com a legislação vigente."
        },

        {
            valor: "veracidade",

            texto: "Declaro que o requerido neste formulário expressa a verdade, assumindo inteira responsabilidade pelas informações prestadas e a autenticidade das cópias dos documentos que devem ser anexadas a esta solicitação."
        },

        {
            valor: "link",

            texto: "Estou ciente de que, após o envio da solicitação, receberei em meu e-mail institucional o link para registro da manifestação da chefia imediata, sendo minha responsabilidade o envio deste para a minha chefia.",

            destaque: true
        },

        {
            valor: "termo",

            texto: "Estou ciente de que, juntamente com o PDF final, contendo todas as manifestações necessárias, que receberei para ciência em meu e-mail institucional, também receberei o link para preenchimento do Termo de Compromisso, o qual deverei ler com atenção, registrar ciência e encaminhar à CGP ou à Coordenação de Concessões (servidores da Reitoria), juntamente com o atestado de matrícula ou carta de aceite, o quanto antes, para contribuir com a celeridade do processo.",

            destaque: true
        },

        {
            valor: "assinaturas",

            texto: "Estou ciente de que, mesmo com o preenchimento do formulário, do Termo de Compromisso e as manifestações subsequentes e necessárias da Chefia, Direção e CIS/CPPD, as assinaturas ainda deverão ser coletadas via SIPAC pela CGP ou Coordenação de Concessões (servidores da Reitoria), na abertura do processo, para que tenham a devida validade.",

            destaque: true
        }

    ];


    compromissos.forEach(function (compromisso) {

        compromissoPDF(

            compromisso.texto,

            compromissosMarcados.includes(
                compromisso.valor
            ),

            compromisso.destaque === true

        );

    });

}

// ==========================================================
// VALIDAÇÃO DAS MANIFESTAÇÕES
// ==========================================================

function validarManifestacoesPDF() {

    const { chefia, direcao, comissao } = manifestacoes;

    function possuiTexto(valor) {

        return typeof valor === "string"
            && valor.trim().length > 0;

    }

    function respostaValida(valor) {

        return valor === "sim" || valor === "nao";

    }

    function dataValida(valor) {

        if (
            typeof valor !== "string"
            || !/^\d{4}-\d{2}-\d{2}$/.test(valor)
        ) {

            return false;

        }

        const data = new Date(`${valor}T00:00:00Z`);

        return !Number.isNaN(data.getTime())
            && data.toISOString().slice(0, 10) === valor;

    }


    // Validar a manifestação da chefia imediata

    if (

        !chefia

        || !possuiTexto(chefia["interesse-institucional"])

        || !possuiTexto(chefia["redistribuicao-tarefas"])

        || !respostaValida(chefia["manifestacao"])

        || !possuiTexto(chefia["chefia-manifestacao"])

        || !dataValida(chefia["data-manifestacao-chefia"])

    ) {

        throw new Error(
            "A manifestação da chefia imediata está incompleta ou inválida."
        );

    }


    // Validar a justificativa da chefia

    if (

        chefia["manifestacao"] === "nao"

        && !possuiTexto(chefia["observacao-chefia"])

    ) {

        throw new Error(
            "A manifestação desfavorável da chefia exige justificativa."
        );

    }


    // Validar a manifestação da segunda instância

    if (

        !direcao

        || !respostaValida(direcao["manifestacao-2instancia"])

        || !possuiTexto(direcao["2instancia-manifestacao"])

        || !dataValida(direcao["data-2instancia"])

    ) {

        throw new Error(
            "A manifestação da segunda instância está incompleta ou inválida."
        );

    }


    // Validar a justificativa da segunda instância

    if (

        direcao["manifestacao-2instancia"] === "nao"

        && !possuiTexto(direcao["observacao-2instancia"])

    ) {

        throw new Error(
            "A manifestação desfavorável da segunda instância exige justificativa."
        );

    }


    // Validar o parecer da comissão

    if (

        !comissao

        || !respostaValida(comissao["parecer-comissao"])

        || !possuiTexto(comissao["observacao-comissao"])

        || !possuiTexto(comissao["responsavel-comissao"])

        || !dataValida(comissao["data-comissao"])

    ) {

        throw new Error(
            "O parecer da CIS/CPPD está incompleto ou inválido."
        );

    }

}
// ==========================================================
// SEÇÃO V - INTERESSE INSTITUCIONAL
// ==========================================================

function secaoInteresseInstitucional() {

    const chefia = manifestacoes.chefia;

    tituloSecao(
        "V – INTERESSE DO AFASTAMENTO PARA A INSTITUIÇÃO"
    );

    escreverTexto(
        "Nos termos do § 3º do art. 22 do Decreto nº 9.991, de 28/08/2019, o afastamento para a participação do servidor interessado está alinhado à área de atribuição de seu cargo efetivo e/ou à área de competências da sua unidade de exercício, conforme descrição a seguir:",
        {
            tamanho: 10,
            alturaLinha: 5,
            espacoDepois: 3
        }
    );

    campoSimples(
        "Descrição:",
        chefia["interesse-institucional"]
    );

}

// ==========================================================
// SEÇÃO VI - REDISTRIBUIÇÃO DAS TAREFAS
// ==========================================================

function secaoRedistribuicaoTarefas() {

    const chefia = manifestacoes.chefia;

    tituloSecao(
        "VI – DESCRIÇÃO E REDISTRIBUIÇÃO DAS TAREFAS DESEMPENHADAS PELO REQUERENTE"
    );

    escreverTexto(
        "Descreva sucintamente quais atividades são desempenhadas pelo(a) requerente e como estas atividades serão redistribuídas entre os demais servidores do setor durante o afastamento do requerente:",
        {
            tamanho: 10,
            alturaLinha: 5,
            espacoDepois: 3
        }
    );

    campoSimples(
        "Descrição:",
        chefia["redistribuicao-tarefas"]
    );

}

// ==========================================================
// SEÇÃO VII - MANIFESTAÇÃO DA CHEFIA IMEDIATA
// ==========================================================

function secaoManifestacaoChefia() {

    const chefia = manifestacoes.chefia;

    blocoManifestacaoPDF({

        titulo: "VII – MANIFESTAÇÃO DA CHEFIA IMEDIATA",

        manifestacao: obterTextoPDF(
            chefia["manifestacao"],
            respostasManifestacao
        ),

        rotuloObservacao: "Observações ou justificativa:",

        observacao: chefia["observacao-chefia"]?.trim()
            || "Não foram apresentadas observações.",

        rotuloResponsavel: "Nome da chefia imediata:",

        responsavel: chefia["chefia-manifestacao"],

        rotuloData: "Data da manifestação:",

        data: formatarDataPDF(
            chefia["data-manifestacao-chefia"]
        )

    });

}
// ==========================================================
// SEÇÃO VIII - MANIFESTAÇÃO DA SEGUNDA INSTÂNCIA
// ==========================================================

function secaoManifestacaoDirecao() {

    const direcao = manifestacoes.direcao;

    blocoManifestacaoPDF({

        titulo: "VIII – MANIFESTAÇÃO DA DIREÇÃO GERAL DO CAMPUS OU PRÓ-REITORIA",

        manifestacao: obterTextoPDF(
            direcao["manifestacao-2instancia"],
            respostasManifestacao
        ),

        rotuloObservacao: "Observações ou justificativa:",

        observacao: direcao["observacao-2instancia"]?.trim()
            || "Não foram apresentadas observações.",

        rotuloResponsavel: "Nome do(a) responsável pela manifestação:",

        responsavel: direcao["2instancia-manifestacao"],

        rotuloData: "Data da manifestação:",

        data: formatarDataPDF(
            direcao["data-2instancia"]
        )

    });

}

// ==========================================================
// SEÇÃO IX - PARECER DA COMISSÃO
// ==========================================================

function secaoParecerComissao() {

    const comissao = manifestacoes.comissao;

    let nomeComissao;

    if (dados["tipo-cargo"] === "docente") {

        nomeComissao = "CPPD";

    } else if (dados["tipo-cargo"] === "tae") {

        nomeComissao = "CIS";

    } else {

        throw new Error(
            "Não foi possível identificar a comissão competente."
        );

    }


    blocoManifestacaoPDF({

        titulo: `IX – PARECER DA ${nomeComissao}`,

        manifestacao: obterTextoPDF(
            comissao["parecer-comissao"],
            respostasManifestacao
        ),

        rotuloObservacao: `Parecer da ${nomeComissao}:`,

        observacao: comissao["observacao-comissao"],

        rotuloResponsavel: "Nome do representante da comissão:",

        responsavel: comissao["responsavel-comissao"],

        rotuloData: "Data do parecer:",

        data: formatarDataPDF(
            comissao["data-comissao"]
        )

    });

}

// ==========================================================
// IDENTIFICAÇÃO DA ETAPA DO DOCUMENTO
// ==========================================================

function identificarEtapaDocumento() {

    if (documentoConsolidado) {

        escreverTexto(
            "REQUERIMENTO CONSOLIDADO – COM MANIFESTAÇÕES",
            {
                tamanho: 10,
                estilo: "bold",
                espacoDepois: 2
            }
        );

        escreverTexto(
            "Este documento reúne o requerimento e as manifestações das instâncias competentes. As assinaturas deverão ser coletadas via SIPAC, na abertura do processo administrativo.",
            {
                tamanho: 9,
                alturaLinha: 4,
                espacoDepois: 6
            }
        );

    } else {

        escreverTexto(
            "REQUERIMENTO INICIAL – PARA CONFERÊNCIA",
            {
                tamanho: 10,
                estilo: "bold",
                espacoDepois: 2
            }
        );

        escreverTexto(
            "Este documento ainda não contém as manifestações obrigatórias e não substitui a abertura do processo administrativo no SIPAC.",
            {
                tamanho: 9,
                alturaLinha: 4,
                espacoDepois: 6
            }
        );

    }

}

// ==========================================================
// GERAÇÃO DO CONTEÚDO DO DOCUMENTO
// ==========================================================

// Validar as manifestações, quando se tratar
// de um requerimento consolidado.

if (documentoConsolidado) {

    validarManifestacoesPDF();

}


// Gerar o conteúdo comum aos dois documentos.

cabecalho();

identificarEtapaDocumento();

secaoDadosPessoais();

secaoDadosAfastamento();

secaoDeclaracao();

secaoCompromissos();


// Acrescentar as manifestações somente
// ao requerimento consolidado.

if (documentoConsolidado) {

    secaoInteresseInstitucional();

    secaoRedistribuicaoTarefas();

    secaoManifestacaoChefia();

    secaoManifestacaoDirecao();

    secaoParecerComissao();

}

// ==========================================================
// INSERÇÃO DOS RODAPÉS E NUMERAÇÃO DAS PÁGINAS
// ==========================================================

const totalPaginas = pdf.getNumberOfPages();


for (
    let pagina = 1;
    pagina <= totalPaginas;
    pagina++
) {

    pdf.setPage(pagina);

    rodape(pagina, totalPaginas);

}

// ==========================================================
// IDENTIFICAÇÃO DO ARQUIVO
// ==========================================================

const nomeServidor = String(dados.nome || "Servidor")

    .normalize("NFD")

    .replace(/[\u0300-\u036f]/g, "")

    .trim()

    .replace(/[^a-zA-Z0-9]+/g, "_")

    .replace(/^_+|_+$/g, "");


const prefixoArquivo = documentoConsolidado
    ? "Requerimento_Consolidado_Afastamento_Integral"
    : "Requerimento_Afastamento_Integral";

const nomeArquivo =
    `${prefixoArquivo}_${nomeServidor || "Servidor"}.pdf`;
   
  // ==========================================================
// RETORNO DO DOCUMENTO GERADO
// ==========================================================

const pdfBase64 = pdf
    .output("datauristring")
    .split(",")[1];


return {

    nomeArquivo,

    pdfBase64

};

}