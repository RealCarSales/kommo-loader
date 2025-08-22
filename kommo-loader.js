// kommo-loader.js
(function () {
  // ====== CONFIG ======
  var KOMMO_ID    = "1052077";
  var KOMMO_HASH  = "0d757045ad9d4d396160eb343349f1160440226b3d127afcfd075fd4e9e9ca40";
  var KOMMO_LANG  = "en";
  var BTN_RIGHT   = "16px";  // ajuste fino
  var BTN_BOTTOM  = "90px";  // ajuste fino (evita barra mobile)
  var SCRIPT_ID   = "crm_plugin_script";
  var BTN_SEL     = "#crm_plugin_button, .crm-plugin__button";
  var ZTOP        = 2147483647;

  function injectStyle() {
    if (document.getElementById("kommo_force_style")) return;
    var css = [
      BTN_SEL + " {",
      "  position: fixed !important;",
      "  z-index: " + ZTOP + " !important;",
      "  right: " + BTN_RIGHT + " !important;",
      "  bottom: " + BTN_BOTTOM + " !important;",
      "  display: block !important;",
      "  visibility: visible !important;",
      "}"
    ].join("\n");
    var style = document.createElement("style");
    style.id = "kommo_force_style";
    style.type = "text/css";
    style.appendChild(document.createTextNode(css));
    (document.head || document.documentElement).appendChild(style);
  }

  function loadKommo() {
    if (document.getElementById(SCRIPT_ID)) return;

    window.crm_plugin = {
      id: KOMMO_ID,
      hash: KOMMO_HASH,
      locale: KOMMO_LANG,
      setMeta: function (p) { this.params = (this.params || []).concat([p]); }
    };
    window.crmPlugin = window.crmPlugin || function () {
      (window.crmPlugin.q = window.crmPlugin.q || []).push(arguments);
    };

    var s = document.createElement("script");
    s.async = true;
    s.id = SCRIPT_ID;
    s.src = "https://gso.kommo.com/js/button.js";
    (document.head || document.body).appendChild(s);
  }

  function ensureButton() {
    injectStyle();

    if (!document.getElementById(SCRIPT_ID)) {
      loadKommo();
      return;
    }

    var btn = document.querySelector(BTN_SEL);
    if (!btn) {
      var old = document.getElementById(SCRIPT_ID);
      if (old && old.parentNode) old.parentNode.removeChild(old);
      loadKommo();
      return;
    }

    try {
      btn.style.position   = "fixed";
      btn.style.zIndex     = String(ZTOP);
      btn.style.right      = BTN_RIGHT;
      btn.style.bottom     = BTN_BOTTOM;
      btn.style.display    = "";
      btn.style.visibility = "";
      btn.removeAttribute("aria-hidden");
    } catch (e) {}
  }

  function boot() {
    injectStyle();
    loadKommo();

    var mo = new MutationObserver(function () {
      clearTimeout(ensureButton._t);
      ensureButton._t = setTimeout(ensureButton, 200);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    ["pageshow", "popstate", "hashchange", "visibilitychange"].forEach(function (ev) {
      window.addEventListener(ev, function () { setTimeout(ensureButton, 150); });
    });

    setInterval(ensureButton, 5000);

    var tries = 0, firstPass = setInterval(function(){
      tries++;
      ensureButton();
      if (tries > 20) clearInterval(firstPass); // ~10s
    }, 500);
  }

  if (document.readyState === "complete") boot();
  else window.addEventListener("load", boot, { once: true });
})();
