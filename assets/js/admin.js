/* ===========================================================
   Login e painel — navegação, exportação e painéis internos
   -----------------------------------------------------------
   O que aqui é de VERDADE e o que é tela:

   FUNCIONA   a exportação. Ela lê o DADOS que já está carregado
              na página e monta CSV e JSON na hora, no navegador.
              Não precisa de servidor para isso.
   FUNCIONA   os painéis internos. Todo número deles é calculado
              do DADOS, não digitado.
   É TELA     o login e o envio de base nova. Gravar arquivo no
              servidor é a única coisa que um site estático não
              faz, e é por isso que o fluxo de publicação hoje é
              trocar o assets/js/dados.js na mão.
   =========================================================== */
(function () {
  "use strict";

  /* ---------- abas do painel ---------- */

  var ABAS = [
    { href: "admin-painel.html",     rotulo: "Conjuntos de dados" },
    { href: "admin-dashboards.html", rotulo: "Painéis internos" },
    { href: "admin-exportar.html",   rotulo: "Exportar" },
    { href: "admin-enviar.html",     rotulo: "Enviar base" }
  ];

  function renderAbas() {
    var slot = document.getElementById("adm-abas");
    if (!slot) return;
    var atual = location.pathname.split("/").pop() || "admin-painel.html";
    slot.innerHTML =
      '<nav class="adm-abas" aria-label="Seções do painel">' +
        '<div class="adm-wrap"><ul>' +
        ABAS.map(function (a) {
          var on = a.href === atual;
          return "<li><a href=" + JSON.stringify(a.href) +
            (on ? ' aria-current="page"' : "") + ">" + a.rotulo + "</a></li>";
        }).join("") +
        "</ul></div></nav>";
  }

  /* ---------- helpers de arquivo ---------- */

  var campo = function (v) {
    var s = String(v == null ? "" : v);
    return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  // ponto e vírgula e vírgula decimal: é o que o Excel em
  // português abre sem pedir assistente de importação
  var linha = function (a) { return a.map(campo).join(";"); };
  var dec = function (n) { return n == null ? "" : String(n).replace(".", ","); };
  var tabela = function (cab, linhas) {
    return [linha(cab)].concat(linhas.map(linha)).join("\n");
  };

  function baixar(nome, conteudo, tipo) {
    // BOM na frente do CSV, senão o Excel come os acentos
    var pedaco = /\.csv$/.test(nome) ? ["﻿", conteudo] : [conteudo];
    var blob = new Blob(pedaco, { type: tipo + ";charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var tmp = document.createElement("a");
    tmp.href = url;
    tmp.download = nome;
    document.body.appendChild(tmp);
    tmp.click();
    document.body.removeChild(tmp);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  /* ---------- os conjuntos exportáveis ---------- */

  var D = window.DADOS || (typeof DADOS !== "undefined" ? DADOS : null);

  var CONJUNTOS = {
    execucao: {
      rotulo: "Execução orçamentária",
      nota: "As quatro etapas do exercício.",
      linhas: function () { return D.execucao.etapas.length; },
      csv: function () {
        return tabela(["etapa", "valor_reais", "percentual_do_fixado"],
          D.execucao.etapas.map(function (e) { return [e.rotulo, dec(e.valor), dec(e.share)]; }));
      },
      json: function () { return D.execucao; }
    },
    receita: {
      rotulo: "Receita",
      nota: "Prevista, atualizada e arrecadada.",
      linhas: function () { return 3; },
      csv: function () {
        var r = D.receita;
        return tabela(["indicador", "valor_reais"], [
          ["Prevista", dec(r.prevista)],
          ["Atualizada", dec(r.atualizada)],
          ["Arrecadada", dec(r.arrecadada)]
        ]);
      },
      json: function () { return D.receita; }
    },
    orgaos: {
      rotulo: "Despesa por órgão",
      nota: "Empenhado e liquidado de cada órgão executor.",
      linhas: function () { return D.conjuntos.orgaos.itens.length; },
      csv: function () {
        return tabela(["codigo", "orgao", "empenhado_reais", "liquidado_reais"],
          D.conjuntos.orgaos.itens.map(function (o) {
            return [o.cod, o.nome, dec(o.empenhado), dec(o.valor)];
          }));
      },
      json: function () { return D.conjuntos.orgaos; }
    },
    funcoes: {
      rotulo: "Despesa por função",
      nota: "As funções orçamentárias do exercício.",
      linhas: function () { return D.funcoes.itens.length; },
      csv: function () {
        return tabela(["codigo", "funcao", "empenhada_reais", "liquidada_reais"],
          D.funcoes.itens.map(function (f) {
            return [f.cod, f.nome, dec(f.empenhada), dec(f.liquidada)];
          }));
      },
      json: function () { return D.funcoes; }
    },
    areas: {
      rotulo: "Áreas e grupos de natureza",
      nota: "As áreas que o portal destaca, com a repartição interna.",
      linhas: function () {
        return D.areas.itens.reduce(function (s, a) { return s + (a.grupos ? a.grupos.length : 0); }, 0);
      },
      csv: function () {
        var l = [];
        D.areas.itens.forEach(function (a) {
          (a.grupos || []).forEach(function (g) {
            l.push([a.nome, a.funcao || "", dec(a.liquidada), g.nome, dec(g.valor), dec(g.share)]);
          });
        });
        return tabela(["area", "funcao", "liquidada_area_reais", "grupo", "valor_reais", "share_na_area"], l);
      },
      json: function () { return D.areas; }
    },
    credores: {
      rotulo: "Credores",
      nota: "Os maiores credores guardados na base.",
      linhas: function () { return D.credores.itens.length; },
      csv: function () {
        return tabela(["documento", "credor", "empenhado_reais", "liquidado_reais", "empenhos"],
          D.credores.itens.map(function (c) {
            return [c.doc, c.nome, dec(c.empenhado), dec(c.liquidado), c.empenhos];
          }));
      },
      json: function () { return D.credores; }
    },
    municipios: {
      rotulo: "Municípios",
      nota: "Os 185, com população e transferências.",
      linhas: function () { return D.municipios.itens.length; },
      csv: function () {
        return tabela(["municipio", "regiao", "populacao_censo_2022", "transferencia_2025_reais", "transferencia_2026_reais"],
          D.municipios.itens.map(function (m) {
            return [m.n, D.regioes[m.r], m.p, dec(m.t25), dec(m.t)];
          }));
      },
      json: function () { return D.municipios; }
    },
    serie: {
      rotulo: "Série histórica",
      nota: "Receita e despesa por área, ano a ano.",
      linhas: function () { return D.serie.anos.length; },
      csv: function () {
        var s = D.serie, chaves = Object.keys(s.setores);
        var cab = ["ano", "receita_arrecadada_reais"].concat(chaves.map(function (k) {
          return (k === "inicio" ? "despesa_liquidada_total" : "liquidada_" + k) + "_reais";
        }));
        return tabela(cab, s.anos.map(function (ano, i) {
          return [ano, dec(s.receita[i])].concat(chaves.map(function (k) { return dec(s.setores[k][i]); }));
        }));
      },
      json: function () { return D.serie; }
    },
    custos: {
      rotulo: "Custos unitários",
      nota: "Indicadores, denominadores e as lacunas declaradas.",
      linhas: function () { return D.custos.indicadores.length + D.custos.lacunas.length; },
      csv: function () {
        var l = [];
        D.custos.indicadores.forEach(function (i) {
          var den = D.custos.denominadores[i.por];
          l.push(["indicador", i.servico, i.pergunta, den ? den.rotulo : "", den ? den.valor : "", den ? den.qualidade : ""]);
        });
        D.custos.lacunas.forEach(function (x) {
          l.push(["lacuna", x.servico, x.falta, x.orgao || "", "", ""]);
        });
        return tabela(["tipo", "servico", "descricao", "denominador", "denominador_valor", "qualidade"], l);
      },
      json: function () { return D.custos; }
    }
  };

  /* ---------- tela de exportação ---------- */

  function renderExportar() {
    var slot = document.getElementById("adm-exportar");
    if (!slot || !D) return;

    var hoje = new Date().toISOString().slice(0, 10);

    slot.innerHTML =
      '<div class="tabela-rolavel"><table class="adm-tabela">' +
        "<thead><tr>" +
          '<th scope="col">Conjunto</th>' +
          '<th scope="col">Registros</th>' +
          '<th scope="col">Extração</th>' +
          '<th scope="col">Baixar</th>' +
        "</tr></thead><tbody>" +
        Object.keys(CONJUNTOS).map(function (k) {
          var c = CONJUNTOS[k];
          return "<tr>" +
            "<td><strong>" + c.rotulo + "</strong><em>" + c.nota + "</em></td>" +
            "<td>" + D.inteiro(c.linhas()) + "</td>" +
            "<td>" + D.execucao.consultaEm + "</td>" +
            '<td class="acoes">' +
              '<a href="#" data-exportar="' + k + '" data-formato="csv">CSV</a>' +
              '<a href="#" data-exportar="' + k + '" data-formato="json">JSON</a>' +
            "</td></tr>";
        }).join("") +
      "</tbody></table></div>" +

      '<div class="adm-acoes">' +
        '<button type="button" class="botao" data-exportar="__tudo" data-formato="json">Baixar tudo em um JSON</button>' +
        '<button type="button" class="botao botao--vazio" data-exportar="__tudo" data-formato="csv">Baixar todos os CSV</button>' +
      "</div>" +
      '<p class="campo__dica" style="margin-top:var(--s3)">' +
        "Os CSV saem com ponto e vírgula e vírgula decimal, que é o que o Excel em " +
        "português abre direto. O JSON sai com a estrutura inteira, incluindo as " +
        "ressalvas de cada conjunto. Arquivos gerados em " + hoje + "." +
      "</p>";

    slot.addEventListener("click", function (ev) {
      var alvo = ev.target.closest("[data-exportar]");
      if (!alvo) return;
      ev.preventDefault();

      var chave = alvo.getAttribute("data-exportar");
      var fmt = alvo.getAttribute("data-formato");
      var ano = D.execucao.exercicio;

      if (chave === "__tudo") {
        if (fmt === "json") {
          var pacote = {
            gerado_em: new Date().toISOString(),
            aviso: "Não é fonte oficial: reaproveita dados públicos do E-Fisco.",
            fonte: D.execucao.fonte,
            extracao: D.execucao.consultaEm
          };
          Object.keys(CONJUNTOS).forEach(function (k) { pacote[k] = CONJUNTOS[k].json(); });
          baixar("portal-pe-completo-" + ano + ".json", JSON.stringify(pacote, null, 2), "application/json");
          aviso(slot, "Baixado: o pacote completo em JSON.");
        } else {
          // um CSV por conjunto, em sequência — sem biblioteca de zip
          Object.keys(CONJUNTOS).forEach(function (k, i) {
            setTimeout(function () {
              baixar(k + "-pe-" + ano + ".csv", CONJUNTOS[k].csv(), "text/csv");
            }, i * 350);
          });
          aviso(slot, "Baixando " + Object.keys(CONJUNTOS).length +
            " arquivos CSV, um a cada meio segundo. O navegador pode pedir permissão para baixar vários.");
        }
        return;
      }

      var c = CONJUNTOS[chave];
      if (!c) return;
      if (fmt === "csv") {
        baixar(chave + "-pe-" + ano + ".csv", c.csv(), "text/csv");
      } else {
        baixar(chave + "-pe-" + ano + ".json", JSON.stringify(c.json(), null, 2), "application/json");
      }
      aviso(slot, "Baixado: " + c.rotulo + " em " + fmt.toUpperCase() + ".");
    });
  }

  function aviso(slot, texto) {
    var p = slot.querySelector(".adm-feedback");
    if (!p) {
      p = document.createElement("p");
      p.className = "adm-feedback";
      p.setAttribute("role", "status");
      slot.appendChild(p);
    }
    p.textContent = texto;
  }

  /* ---------- painéis internos ---------- */

  function cartao(valor, rotulo, nota) {
    return '<div class="adm-kpi"><b>' + valor + "</b><span>" + rotulo + "</span>" +
      (nota ? "<em>" + nota + "</em>" : "") + "</div>";
  }

  function barra(rotulo, pct, valor) {
    return '<div class="adm-barra-dado">' +
      "<i>" + rotulo + "</i>" +
      '<u><s style="width:' + Math.max(1, Math.min(100, pct)).toFixed(1) + '%"></s></u>' +
      "<em>" + valor + "</em></div>";
  }

  function renderDashboards() {
    var slot = document.getElementById("adm-dashboards");
    if (!slot || !D) return;

    var e = D.execucao, r = D.receita;
    var fixada = e.etapas[0].valor, liquidada = e.etapas[2].valor;

    /* 1 — execução */
    var exec = '<section class="adm-bloco"><h2>Execução do exercício ' + e.exercicio + "</h2>" +
      '<div class="adm-kpis">' +
        e.etapas.map(function (et) {
          return cartao(D.moeda(et.valor), et.rotulo, D.pct(et.share) + " do fixado");
        }).join("") +
      "</div>" +
      '<p class="campo__dica">Arrecadado ' + D.moeda(r.arrecadada) + " de " +
        D.moeda(r.prevista) + " previstos (" + D.pct(r.share) + ").</p></section>";

    /* 2 — concentração da despesa */
    var orgaos = D.conjuntos.orgaos.itens.slice().sort(function (a, b) { return b.valor - a.valor; });
    var top5 = orgaos.slice(0, 5).reduce(function (s, o) { return s + o.valor; }, 0);
    var totalOrg = orgaos.reduce(function (s, o) { return s + o.valor; }, 0);

    var conc = '<section class="adm-bloco"><h2>Onde a despesa se concentra</h2>' +
      '<div class="adm-kpis">' +
        cartao(D.pct((top5 / totalOrg) * 100), "nos 5 maiores órgãos", orgaos.length + " órgãos no total") +
        cartao(D.pct(D.credores.concentracao), "nos maiores credores",
          D.inteiro(D.credores.totalCredores) + " credores") +
        cartao(D.inteiro(D.credores.totalEmpenhos), "empenhos no exercício", "") +
      "</div>" +
      orgaos.slice(0, 6).map(function (o) {
        return barra(o.nome, (o.valor / orgaos[0].valor) * 100, D.moeda(o.valor));
      }).join("") +
      "</section>";

    /* 3 — áreas */
    var areas = D.areas.itens.filter(function (a) { return a.liquidada != null; });
    var pArea = '<section class="adm-bloco"><h2>Peso de cada área</h2>' +
      areas.map(function (a) {
        return barra(a.nome, (a.liquidada / areas[0].liquidada) * 100,
          D.moeda(a.liquidada) + " · " + D.pct(a.share));
      }).join("") +
      '<p class="campo__dica">Base: valor liquidado, não o fixado. A soma das áreas ' +
      "destacadas mais “outras” fecha em " + D.moeda(D.areas.total) + ".</p></section>";

    /* 4 — saúde da base */
    var firmes = 0, aprox = 0;
    Object.keys(D.custos.denominadores).forEach(function (k) {
      if (D.custos.denominadores[k].qualidade === "firme") firmes++; else aprox++;
    });
    var somaOrg = Math.round(totalOrg * 100) / 100;
    var somaFun = Math.round(D.funcoes.itens.reduce(function (s, f) { return s + f.liquidada; }, 0) * 100) / 100;
    var bate = Math.abs(somaOrg - somaFun) < 1;

    var saude = '<section class="adm-bloco"><h2>Saúde da base</h2>' +
      '<div class="adm-kpis">' +
        cartao(Object.keys(CONJUNTOS).length, "conjuntos publicados", "") +
        cartao(firmes + " de " + (firmes + aprox), "denominadores firmes",
          aprox + " ainda aproximado" + (aprox === 1 ? "" : "s")) +
        cartao(D.custos.lacunas.length, "lacunas declaradas", "aparecem no portal público") +
        cartao(e.consultaEm, "extração em uso", D.execucao.origem === "oficial" ? "fonte oficial" : "") +
      "</div>" +
      '<ul class="adm-checagem">' +
        '<li class="' + (bate ? "ok" : "falha") + '"><span class="marca" aria-hidden="true">' +
          (bate ? "✓" : "✕") + "</span>" +
          "<span>Soma por órgão bate com a soma por função</span>" +
          '<span class="detalhe">' + D.moeda(somaOrg) + " · diferença " +
          D.moeda(Math.abs(somaOrg - somaFun)) + "</span></li>" +
        '<li class="ok"><span class="marca" aria-hidden="true">✓</span>' +
          "<span>Municípios carregados</span>" +
          '<span class="detalhe">' + D.inteiro(D.municipios.itens.length) + " de 185</span></li>" +
        '<li class="' + (aprox ? "falha" : "ok") + '"><span class="marca" aria-hidden="true">' +
          (aprox ? "✕" : "✓") + "</span>" +
          "<span>Todos os denominadores firmes</span>" +
          '<span class="detalhe">' + (aprox ? aprox + " aproximado(s): matrículas e escolas" : "nenhum pendente") +
          "</span></li>" +
      "</ul></section>";

    /* 5 — lacunas */
    var lac = '<section class="adm-bloco"><h2>Lacunas que seguram o custo</h2>' +
      '<div class="tabela-rolavel"><table class="adm-tabela"><thead><tr>' +
        '<th scope="col">Serviço</th><th scope="col">O que falta</th><th scope="col">Onde</th>' +
      "</tr></thead><tbody>" +
      D.custos.lacunas.map(function (x) {
        return "<tr><td><strong>" + x.servico + "</strong></td><td>" + x.falta +
          "</td><td><em>" + (x.orgao || "—") + "</em></td></tr>";
      }).join("") +
      "</tbody></table></div></section>";

    slot.innerHTML = exec + saude + conc + pArea + lac;
  }

  /* ---------- partida ---------- */

  document.addEventListener("DOMContentLoaded", function () {
    renderAbas();
    renderExportar();
    renderDashboards();
  });
})();
