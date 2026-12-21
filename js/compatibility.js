(function () {
  var ua = navigator.userAgent || "";
  var isIOS = /iPad|iPhone|iPod/.test(ua);
  var match = ua.match(/OS (\d+)_/);
  var iosVersion = match ? parseInt(match[1], 10) : null;
  window.EchorynCompatibility = {
    isIOS: isIOS,
    iosVersion: iosVersion,
    legacyMode: !!(isIOS && iosVersion && iosVersion < 13),
    supportsVideo: !!document.createElement("video").canPlayType,
    supportsLocalStorage: (function () {
      try { localStorage.setItem("__e", "1"); localStorage.removeItem("__e"); return true; }
      catch (e) { return false; }
    }())
  };
  if (window.EchorynCompatibility.legacyMode) {
    document.documentElement.className += " legacy-device";
  }
}());