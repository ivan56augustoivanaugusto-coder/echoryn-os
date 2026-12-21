(function () {
  function byId(id) { return document.getElementById(id); }
  function addClass(el, name) {
    if (!el) return;
    if ((" " + el.className + " ").indexOf(" " + name + " ") === -1) el.className += " " + name;
  }
  function removeClass(el, name) {
    if (!el) return;
    el.className = (" " + el.className + " ").replace(" " + name + " ", " ").replace(/^\s+|\s+$/g, "");
  }
  function showPage(name) {
    var pages = document.querySelectorAll(".page"), nav = document.querySelectorAll(".nav-item"), i;
    for (i = 0; i < pages.length; i++) {
      removeClass(pages[i], "active");
      if (pages[i].id === "page-" + name) addClass(pages[i], "active");
    }
    for (i = 0; i < nav.length; i++) {
      removeClass(nav[i], "active");
      if (nav[i].getAttribute("data-page") === name) addClass(nav[i], "active");
    }
    window.scrollTo(0, 0);
  }
  function clickHandler(e) {
    e = e || window.event;
    var target = e.target || e.srcElement;
    while (target && target !== document && !target.getAttribute("data-page")) target = target.parentNode;
    if (target && target.getAttribute && target.getAttribute("data-page")) {
      if (e.preventDefault) e.preventDefault();
      showPage(target.getAttribute("data-page"));
    }
  }
  document.addEventListener("click", clickHandler, false);
  byId("settingsShortcut").addEventListener("click", function () { showPage("settings"); }, false);

  function saveSetting(key, value) {
    try { localStorage.setItem("echoryn-" + key, value ? "1" : "0"); } catch (e) {}
  }
  function loadSetting(id, key, className) {
    var el = byId(id), value = false;
    try { value = localStorage.getItem("echoryn-" + key) === "1"; } catch (e) {}
    el.checked = value;
    if (value) addClass(document.body, className);
    el.addEventListener("change", function () {
      saveSetting(key, el.checked);
      if (el.checked) addClass(document.body, className); else removeClass(document.body, className);
    }, false);
  }
  loadSetting("compactMode", "compact", "compact-mode");
  loadSetting("reducedMotion", "motion", "reduced-motion");

  var siteButton = byId("openSite");
  siteButton.addEventListener("click", function () {
    var url = byId("siteUrl").value;
    if (!/^https?:\/\//i.test(url)) { alert("Digite um endereço começando com http:// ou https://."); return; }
    window.open(url, "_blank");
  }, false);

  var projectUrl = byId("mobileProjectUrl").value;
  var mobileProjectLink = byId("mobileProjectLink");
  if (window.location && /^https?:\/\//i.test(window.location.href) && window.location.hostname.indexOf("github.io") !== -1) {
    projectUrl = window.location.href;
    byId("mobileProjectUrl").value = projectUrl;
    mobileProjectLink.href = projectUrl;
  }

  byId("shareProjectLink").addEventListener("click", function () {
    var urlField = byId("mobileProjectUrl");
    urlField.focus();
    if (urlField.select) urlField.select();
    if (navigator.share) {
      navigator.share({ title: "ECHORYN OS", text: "Abrir ECHORYN OS", url: projectUrl });
      return;
    }
    if (document.execCommand) {
      try {
        if (document.execCommand("copy")) { alert("Endereço copiado."); return; }
      } catch (e) {}
    }
    window.location.href = "mailto:?subject=ECHORYN%20OS&body=" + encodeURIComponent(projectUrl);
  }, false);
}());