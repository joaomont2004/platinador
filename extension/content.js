// Platinador: mostra o guia de platina do jogo na página da Steam.
// O appId vai para o background.js, que consulta o site. Nada mais é coletado.
(function () {
  "use strict";

  function getAppId() {
    var m =
      location.pathname.match(/^\/app\/(\d+)(?:\/|$)/) ||
      location.pathname.match(/^\/stats\/(\d+)\/achievements/);
    return m ? m[1] : null;
  }

  var isPt = (navigator.language || "").toLowerCase().indexOf("pt") === 0;

  function render(data) {
    if (document.getElementById("platinador-guide")) return;
    var url = isPt ? data.urls.pt : data.urls.en;
    var parts = [
      isPt ? "Guia de platina no Platinador" : "Platinum guide on Platinador",
    ];
    if (data.difficulty != null) {
      parts.push(
        (isPt ? "dificuldade " : "difficulty ") + data.difficulty + "/10",
      );
    }
    if (data.hours != null) parts.push("~" + data.hours + " h");

    var box = document.createElement("div");
    box.id = "platinador-guide";
    box.style.cssText =
      "display:flex;flex-wrap:wrap;align-items:center;gap:8px;" +
      "margin:8px auto;padding:10px 14px;max-width:940px;box-sizing:border-box;" +
      "background:#1b1916;border:1px solid #3a342c;border-radius:6px;" +
      "color:#f1e9dc;font:14px/1.4 Arial,sans-serif;position:relative;z-index:10;";

    var text = document.createElement("span");
    text.textContent = parts.join(" · ");
    box.appendChild(text);

    var link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = isPt ? "Abrir guia →" : "Open guide →";
    link.style.cssText = "color:#d4a84b;font-weight:bold;text-decoration:none;";
    box.appendChild(link);

    var host =
      document.querySelector(".page_content_ctn") ||
      document.querySelector("#responsive_page_template_content") ||
      document.querySelector(".responsive_page_content") ||
      document.body;
    host.insertBefore(box, host.firstChild);
  }

  var appId = getAppId();
  if (!appId) return;

  // O fetch fica no background.js (a CSP da Steam bloquearia aqui).
  chrome.runtime.sendMessage(
    { type: "platinador:guide", appId: appId },
    function (data) {
      if (chrome.runtime.lastError) return;
      if (data && data.found && data.urls) render(data);
    },
  );
})();
