// Busca o guia no site a partir do service worker: as páginas da Steam têm
// Content-Security-Policy que bloquearia o fetch feito direto no content script.
// Só o appId (número público do jogo) é enviado. Nada mais é coletado.
var SITE = "https://platinador.vercel.app";

chrome.runtime.onMessage.addListener(function (msg, _sender, sendResponse) {
  if (!msg || msg.type !== "platinador:guide" || !/^\d+$/.test(msg.appId)) {
    return false;
  }
  fetch(SITE + "/api/guide/" + msg.appId, { credentials: "omit" })
    .then(function (r) {
      return r.ok ? r.json() : null;
    })
    .then(function (data) {
      sendResponse(data);
    })
    .catch(function () {
      sendResponse(null);
    });
  return true; // resposta assíncrona
});
