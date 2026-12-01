/* ZyroDev - Atualizacao obrigatoria (1min30) + troca automatica Natal -> Ano Novo
   Natal termina e Ano Novo comeca em 27/12/2026 00:00 (Brasilia). */
(function () {
  "use strict";
  var ANO_NOVO = new Date("2026-12-27T00:00:00-03:00").getTime();
  var DURACAO = 90; // segundos (1 minuto e meio)
  var CHAVE = "zyrodev_versao_aplicada";
  var CHAVE_ANDAMENTO = "zyrodev_update_andamento";

  var IMG_ANO_NOVO = "./fotos/anonovozyro.png";
  function imgAtualizacao() { return Date.now() >= ANO_NOVO ? IMG_ANO_NOVO : "./fotos/atualinatalzyro.png"; }
  function versaoAtual() { return Date.now() >= ANO_NOVO ? "ano-novo-2027-v1" : "natal-2026-v1"; }
  function lerLS(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function gravarLS(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function apagarLS(k) { try { localStorage.removeItem(k); } catch (e) {} }

  // tema de evento: usado pelo restante do site
  window.ZYRO_EVENTO = Date.now() >= ANO_NOVO ? "ano-novo" : "natal";
  window.ZYRO_ANO_NOVO_TS = ANO_NOVO;

  function css() {
    var st = document.getElementById("zyroUpdCss");
    if (!st) { st = document.createElement("style"); st.id = "zyroUpdCss"; document.head.appendChild(st); }
    st.textContent =
      "#zyroUpdateOverlay{position:fixed;inset:0;z-index:2147483647;display:none;align-items:center;justify-content:center;padding:20px;background:linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,.85)),url('"+imgAtualizacao()+"') center/cover no-repeat,#000;font-family:Inter,Arial,sans-serif}" +
      "#zyroUpdateOverlay .zc{width:100%;max-width:460px;padding:28px;text-align:center;background:rgba(0,0,0,.85);border:1px solid rgba(255,106,0,.65);border-radius:18px;box-shadow:0 0 35px rgba(255,106,0,.25)}" +
      "#zyroUpdateOverlay h2{color:#ff6a00;font-size:26px;margin:0 0 10px}" +
      "#zyroUpdateOverlay p{color:#fff;font-size:14px;line-height:1.6;margin:0 0 20px}" +
      "#zyroUpdateButton{width:100%;padding:15px;border:0;border-radius:10px;background:#ff6a00;color:#000;font-weight:900;font-size:16px;cursor:pointer}" +
      "#zyroUpdateButton:disabled{opacity:.7;cursor:wait}" +
      "#zyroProgressArea{display:none;margin-top:22px}" +
      ".zyro-progress-track{height:12px;background:#292929;border-radius:20px;overflow:hidden}" +
      "#zyroProgressBar{width:0%;height:100%;background:#ff6a00;border-radius:20px;transition:width 1s linear}" +
      "#zyroProgressText{display:block;color:#fff;margin-top:12px;font-size:14px}";
  }

  function montar() {
    var ov = document.getElementById("zyroUpdateOverlay");
    if (ov) ov.parentNode.removeChild(ov);
    ov = document.createElement("div");
    ov.id = "zyroUpdateOverlay";
    ov.innerHTML =
      '<div class="zc"><h2>ATUALIZAR ZYRO</h2>' +
      '<p>Uma nova versão da ZyroDev está disponível!<br>A atualização é obrigatória para continuar usando o site.</p>' +
      '<button id="zyroUpdateButton" type="button">ATUALIZAR ZYRO</button>' +
      '<div id="zyroProgressArea"><div class="zyro-progress-track"><div id="zyroProgressBar"></div></div>' +
      '<span id="zyroProgressText"></span></div></div>';
    document.body.appendChild(ov);
    return ov;
  }

  // limpa cache, service workers e baixa tudo de novo (atualizacao de verdade)
  function limparTudo() {
    var tarefas = [];
    try {
      if ("caches" in window) {
        tarefas.push(caches.keys().then(function (ks) {
          return Promise.all(ks.map(function (k) { return caches.delete(k); }));
        }));
      }
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
        tarefas.push(navigator.serviceWorker.getRegistrations().then(function (rs) {
          return Promise.all(rs.map(function (r) { return r.unregister(); }));
        }));
      }
      // forca o navegador a rebaixar a pagina e os scripts, ignorando o cache
      var urls = [location.href.split("#")[0]];
      [].forEach.call(document.querySelectorAll("script[src],link[rel=stylesheet]"), function (el) {
        var u = el.src || el.href;
        if (u && u.indexOf(location.origin) === 0) urls.push(u);
      });
      urls.forEach(function (u) {
        tarefas.push(fetch(u, { cache: "reload", credentials: "same-origin" }).catch(function () {}));
      });
    } catch (e) {}
    return Promise.all(tarefas).catch(function () {});
  }

  function concluir(versao) {
    limparTudo().then(function () {
      gravarLS(CHAVE, versao);
      apagarLS(CHAVE_ANDAMENTO);
      var url = new URL(location.href);
      url.searchParams.set("_zyro", Date.now());
      location.replace(url.toString());
    });
  }

  function iniciar(ov, versao, restante) {
    var btn = document.getElementById("zyroUpdateButton");
    var area = document.getElementById("zyroProgressArea");
    var bar = document.getElementById("zyroProgressBar");
    var txt = document.getElementById("zyroProgressText");
    btn.disabled = true;
    btn.textContent = "ATUALIZANDO...";
    area.style.display = "block";
    var fim = Date.now() + restante * 1000;
    gravarLS(CHAVE_ANDAMENTO, String(fim)); // se der F5, continua de onde parou
    var feito = false;
    function tick() {
      var seg = Math.max(0, Math.ceil((fim - Date.now()) / 1000));
      bar.style.width = (((DURACAO - seg) / DURACAO) * 100) + "%";
      txt.textContent = seg > 0 ? "Atualizando ZyroDev... " + seg + " segundos" : "Atualização concluída! Abrindo o site...";
      if (seg <= 0 && !feito) { feito = true; clearInterval(iv); concluir(versao); }
    }
    var iv = setInterval(tick, 500);
    tick();
  }

  function mostrar(versao) {
    css();
    var ov = montar();
    ov.style.display = "flex";
    document.documentElement.style.overflow = "hidden";
    // bloqueia teclas de atalho e voltar enquanto atualiza
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); }
    }, true);
    document.getElementById("zyroUpdateButton").addEventListener("click", function () {
      iniciar(ov, versao, DURACAO);
    });
    // se a pessoa recarregou no meio da atualizacao, continua o tempo que faltava
    var andamento = parseInt(lerLS(CHAVE_ANDAMENTO) || "0", 10);
    if (andamento && andamento > Date.now()) {
      iniciar(ov, versao, Math.ceil((andamento - Date.now()) / 1000));
    } else if (andamento) {
      concluir(versao);
    }
  }

  function checar() {
    var versao = versaoAtual();
    if (lerLS(CHAVE) === versao) { apagarLS(CHAVE_ANDAMENTO); return; }
    if (document.body) mostrar(versao);
    else document.addEventListener("DOMContentLoaded", function () { mostrar(versao); });
  }

  // ===== Tema de Ano Novo: troca imagem de fundo e tira enfeites de Natal a partir de 27/12 =====
  function temaAnoNovo() {
    if (Date.now() < ANO_NOVO) return;
    if (!document.getElementById("zyroAnoNovoCss")) {
      var st = document.createElement("style");
      st.id = "zyroAnoNovoCss";
      st.textContent = ".navbar::after,.natal-snow,#natal-neve,.nt-luzes,#ntNeve,.nt-banner{display:none!important}";
      document.head.appendChild(st);
    }
    [].forEach.call(document.querySelectorAll('img[alt="Festa de Natal ZyroDev"]'), function (i) {
      i.src = IMG_ANO_NOVO; i.alt = "Ano Novo ZyroDev"; i.style.filter = "";
    });
    document.documentElement.classList.add("tema-ano-novo");
  }
  function aplicarTema() {
    if (document.body) temaAnoNovo();
    else document.addEventListener("DOMContentLoaded", temaAnoNovo);
  }
  aplicarTema();

  checar();

  // se o site estiver aberto na virada de 27/12, exige nova atualizacao na hora
  var falta = ANO_NOVO - Date.now();
  if (falta > 0 && falta < 2147483000) setTimeout(function () { checar(); temaAnoNovo(); }, falta + 500);
})();
