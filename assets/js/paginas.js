/* ===========================================================
   Páginas de serviço do rodapé: acessibilidade, mapa do site
   e fontes dos dados.
   -----------------------------------------------------------
   O mapa e a página de fontes são MONTADOS A PARTIR DO DADOS,
   não escritos à mão. Assim eles não mentem quando a base é
   trocada: a data de extração, a contagem de órgãos, de
   municípios e a lista de lacunas saem do próprio arquivo que
   alimenta o portal.
   =========================================================== */
(function () {
  "use strict";

  var D = window.DADOS || (typeof DADOS !== "undefined" ? DADOS : null);

  /* ---------- mapa do site ---------- */

  var PAGINAS = [
    { href: "index.html",    rotulo: "Início",
      nota: "As duas perguntas lado a lado, a trilha da despesa, a do custo e os 185 municípios nas duas leituras." },
    { href: "geral.html",    rotulo: "Geral",
      nota: "O Estado inteiro, nas abas de despesa e de custo." },
    { href: "educacao.html", rotulo: "Educação", nota: "Função 12." },
    { href: "saude.html",    rotulo: "Saúde",    nota: "Função 10." },
    { href: "politica.html", rotulo: "Gestão",   nota: "Funções de administração." },
    { href: "cultura.html",  rotulo: "Cultura",  nota: "Função 13." },
    { href: "seguranca.html",rotulo: "Segurança",nota: "Função 06." }
  ];

  var CONSULTAS = {
    despesa: ["Despesa por órgão", "Despesa por credor", "Contratos vigentes",
              "Série histórica", "Todas as consultas"],
    custo:   ["Custo por área", "Custo por órgão", "Composição do custo",
              "O que falta apurar", "Como calculamos"]
  };

  function renderMapa() {
    var slot = document.getElementById("mapa-do-site");
    if (!slot) return;

    slot.innerHTML =
      '<section class="card">' +
        '<div class="card__header"><h2 class="card__title">Páginas</h2></div>' +
        '<div class="card__body"><ul class="lista-mapa">' +
        PAGINAS.map(function (p) {
          return "<li><a href=\"" + p.href + "\">" + p.rotulo + "</a>" +
            '<span class="pequeno">' + p.nota + "</span></li>";
        }).join("") +
        "</ul></div></section>" +

      '<section class="card">' +
        '<div class="card__header"><h2 class="card__title">Consultas</h2></div>' +
        '<div class="card__body">' +
          '<p class="chart-caption">As consultas abrem em janela sobre a página, com busca, ' +
          "ordenação e download. Estão no fim de cada página, conforme a aba escolhida.</p>" +
          '<div class="mapa-colunas">' +
            "<div><h3>Sobre despesas</h3><ul>" +
              CONSULTAS.despesa.map(function (c) { return "<li>" + c + "</li>"; }).join("") +
            "</ul></div>" +
            "<div><h3>Sobre custos</h3><ul>" +
              CONSULTAS.custo.map(function (c) { return "<li>" + c + "</li>"; }).join("") +
            "</ul></div>" +
          "</div>" +
        "</div></section>" +

      '<section class="card">' +
        '<div class="card__header"><h2 class="card__title">Serviço</h2></div>' +
        '<div class="card__body"><ul class="lista-mapa">' +
          '<li><a href="fontes.html">Fontes dos dados</a><span class="pequeno">De onde vem cada conjunto e o que ainda falta apurar.</span></li>' +
          '<li><a href="acessibilidade.html">Acessibilidade</a><span class="pequeno">Recursos do portal, atalhos de teclado e como relatar uma barreira.</span></li>' +
          '<li><a href="admin.html">Login</a><span class="pequeno">Entrada da área de administração, só para administradores do sistema.</span></li>' +
        "</ul></div></section>";
  }

  /* ---------- fontes dos dados ---------- */

  function renderFontes() {
    var slot = document.getElementById("fontes-dados");
    if (!slot || !D) return;

    var e = D.execucao, den = D.custos.denominadores;

    var conjuntos = [
      ["Execução orçamentária", "E-Fisco / SEFAZ-PE", e.consultaEm,
       e.etapas.length + " etapas, do fixado ao pago"],
      ["Receita", "E-Fisco / SEFAZ-PE", e.consultaEm,
       "Prevista, atualizada e arrecadada"],
      ["Despesa por órgão", "E-Fisco / SEFAZ-PE", e.consultaEm,
       D.inteiro(D.conjuntos.orgaos.itens.length) + " órgãos executores"],
      ["Despesa por função", "E-Fisco / SEFAZ-PE", e.consultaEm,
       D.inteiro(D.funcoes.itens.length) + " funções orçamentárias"],
      ["Credores", "E-Fisco / SEFAZ-PE", e.consultaEm,
       D.inteiro(D.credores.totalCredores) + " credores no exercício"],
      ["Transferências a municípios", "E-Fisco / SEFAZ-PE", e.consultaEm,
       D.inteiro(D.municipios.itens.length) + " municípios"],
      ["Série histórica", "E-Fisco / SEFAZ-PE", e.consultaEm,
       D.serie.anos[0] + " a " + D.serie.anos[D.serie.anos.length - 1]],
      ["População", "IBGE — Censo 2022", "Censo 2022",
       D.inteiro(den.populacao.valor) + " habitantes"],
      ["Matrículas e unidades da rede estadual", "Censo Escolar / INEP", "Censo Escolar",
       D.inteiro(den.alunosRedeEstadual.valor) + " matrículas e " +
       D.inteiro(den.escolasRedeEstadual.valor) + " unidades"]
    ];

    function selo(q) {
      return q === "firme"
        ? '<span class="selo-dado selo-dado--firme">firme</span>'
        : '<span class="selo-dado selo-dado--aprox">aproximado</span>';
    }

    slot.innerHTML =
      '<section class="card">' +
        '<div class="card__header"><h2 class="card__title">De onde vem cada número</h2></div>' +
        '<div class="card__body">' +
          '<div class="tabela-rolavel"><table class="tabela-fontes">' +
            "<thead><tr><th>Conjunto</th><th>Fonte</th><th>Extração</th><th>Tamanho</th></tr></thead><tbody>" +
            conjuntos.map(function (c) {
              return "<tr><td><strong>" + c[0] + "</strong></td><td>" + c[1] +
                "</td><td>" + c[2] + "</td><td>" + c[3] + "</td></tr>";
            }).join("") +
          "</tbody></table></div>" +
          '<p class="chart-caption">A data de extração é a do dia em que os valores foram ' +
          "consultados no E-Fisco, não a do dia em que esta página foi aberta.</p>" +
        "</div></section>" +

      '<section class="card">' +
        '<div class="card__header"><h2 class="card__title">Os denominadores do custo</h2></div>' +
        '<div class="card__body">' +
          '<p class="chart-caption">Todo custo unitário é uma divisão. Estes são os números ' +
          "embaixo da linha, e a qualidade de cada um.</p>" +
          '<ul class="lista-denominador">' +
          Object.keys(den).map(function (k) {
            var d = den[k];
            return "<li><b>" + D.inteiro(d.valor) + "</b> " + d.rotulo + " " + selo(d.qualidade) +
              (d.fonte ? '<span class="pequeno">' + d.fonte + "</span>" : "") + "</li>";
          }).join("") +
          "</ul></div></section>" +

      '<section class="card">' +
        '<div class="card__header"><h2 class="card__title">O que ainda não sabemos</h2></div>' +
        '<div class="card__body">' +
          '<p class="chart-caption">O portal publica as lacunas em vez de escondê-las. ' +
          "Enquanto elas existirem, o custo correspondente é estimativa, não apuração.</p>" +
          '<ul class="lista-lacuna">' +
          D.custos.lacunas.map(function (l) {
            return "<li><b>" + l.servico + "</b> falta " + l.falta +
              (l.orgao ? '<span class="pequeno">' + l.orgao + "</span>" : "") + "</li>";
          }).join("") +
          "</ul></div></section>" +

      '<section class="card">' +
        '<div class="card__header"><h2 class="card__title">Baixar as bases</h2></div>' +
        '<div class="card__body">' +
          '<p class="chart-caption">Os mesmos dados que alimentam as telas, em arquivo aberto. ' +
          'Os downloads estão no rodapé de qualquer página, na faixa "Dados abertos".</p>' +
        "</div></section>";
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderMapa();
    renderFontes();
  });
})();
