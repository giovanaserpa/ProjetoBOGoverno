/* ===========================================================
   Página de resultados da busca.
   -----------------------------------------------------------
   Antes, apertar Enter no campo do topo não fazia nada: o
   formulário tinha onsubmit="return false" e só existia a lista
   suspensa. Quem digitava e apertava Enter — que é o gesto mais
   comum — ficava olhando para a mesma tela.
   O índice é o mesmo que alimenta a lista suspensa; o layout.js
   o deixa em window.__INDICE_BUSCA quando monta o cabeçalho.
   =========================================================== */
(function () {
  "use strict";

  function limpar(x) {
    return String(x).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  function termoDaUrl() {
    var m = location.search.match(/[?&]q=([^&]*)/);
    return m ? decodeURIComponent(m[1].replace(/\+/g, " ")).trim() : "";
  }

  function render() {
    var saida = document.getElementById("busca-resultados");
    var resumo = document.getElementById("busca-resumo");
    if (!saida) return;

    var q = termoDaUrl();
    var campo = document.getElementById("busca-campo");
    if (campo) campo.value = q;

    var indice = window.__INDICE_BUSCA || [];

    if (!q) {
      if (resumo) resumo.textContent = "Escreva um termo no campo de busca, no alto da página.";
      saida.innerHTML = '<section class="card"><div class="card__body">' +
        '<p>Dá para procurar por um órgão, um município, uma área do orçamento, ' +
        "uma consulta ou um termo do orçamento, como empenho ou liquidação.</p>" +
        "</div></section>";
      return;
    }

    var alvo = limpar(q);
    var palavras = alvo.split(/\s+/).filter(Boolean);

    var achados = indice.map(function (it) {
      var campoBusca = limpar(it.titulo + " " + it.desc + " " + (it.termos || ""));
      var peso = 0;
      // o termo inteiro vale mais do que as palavras soltas, e
      // começo de título vale mais do que meio de descrição
      if (campoBusca.indexOf(alvo) !== -1) peso += 10;
      if (limpar(it.titulo).indexOf(alvo) === 0) peso += 8;
      palavras.forEach(function (p) {
        if (campoBusca.indexOf(p) !== -1) peso += 2;
      });
      return { it: it, peso: peso };
    }).filter(function (x) { return x.peso > 0; })
      .sort(function (a, b) { return b.peso - a.peso; })
      .slice(0, 40);

    if (resumo) {
      resumo.textContent = achados.length
        ? achados.length + (achados.length === 1 ? " resultado para “" : " resultados para “") + q + "”."
        : "Nenhum resultado para “" + q + "”.";
    }

    if (!achados.length) {
      saida.innerHTML = '<section class="card"><div class="card__body">' +
        "<p>Não encontrei nada com esse termo. Vale tentar:</p>" +
        '<ul class="lista-mapa">' +
          "<li><b>O nome de um órgão</b><span class=\"pequeno\">Secretaria de Saúde, IASSEPE, SEAP</span></li>" +
          "<li><b>O nome de um município</b><span class=\"pequeno\">Recife, Petrolina, Serra Talhada</span></li>" +
          "<li><b>Uma área</b><span class=\"pequeno\">Educação, Saúde, Segurança, Cultura</span></li>" +
          "<li><b>Um termo do orçamento</b><span class=\"pequeno\">empenho, liquidação, dotação</span></li>" +
        "</ul>" +
        '<p style="margin-top:var(--s4)">Se o dado não existe no portal, ele pode ser pedido ' +
        'pelo Serviço de Informação ao Cidadão. O caminho está no rodapé.</p>' +
        "</div></section>";
      return;
    }

    saida.innerHTML = '<section class="card"><div class="card__body">' +
      '<ul class="lista-busca">' +
      achados.map(function (x) {
        return '<li><a href="' + x.it.href + '">' +
          '<span class="lista-busca__titulo">' + x.it.titulo + "</span>" +
          '<span class="lista-busca__desc">' + x.it.desc + "</span></a></li>";
      }).join("") +
      "</ul></div></section>";
  }

  document.addEventListener("DOMContentLoaded", function () {
    // o índice só existe depois que o layout monta o cabeçalho
    window.setTimeout(render, 0);
  });
})();
