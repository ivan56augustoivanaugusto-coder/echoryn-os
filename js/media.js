(function () {
  function byId(id) { return document.getElementById(id); }
  function make(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.appendChild(document.createTextNode(text));
    return el;
  }
  var movieData = [];
  var currentFilter = "all";
  function renderMovies() {
    var grid = byId("movieGrid"), i, item, card, art, title, desc, button, links, sourceLink, licenseLink;
    grid.innerHTML = "";
    for (i = 0; i < movieData.length; i++) {
      item = movieData[i];
      if (currentFilter !== "all" && currentFilter !== item.type) continue;
      card = make("div", "media-card");
      art = make("div", "media-art", "▶");
      title = make("b", "", item.title);
      desc = make("p", "", item.desc);
      button = make("button", "primary-button", "Assistir");
      button.type = "button";
      button.setAttribute("data-video-url", item.url);
      button.style.padding = "9px 12px";
      button.style.fontSize = "11px";
      links = make("div", "media-links");
      if (item.source_url) {
        sourceLink = make("a", "", "Fonte oficial");
        sourceLink.href = item.source_url;
        sourceLink.target = "_blank";
        sourceLink.rel = "noopener";
        links.appendChild(sourceLink);
      }
      if (item.license_url) {
        licenseLink = make("a", "", "Licença");
        licenseLink.href = item.license_url;
        licenseLink.target = "_blank";
        licenseLink.rel = "noopener";
        links.appendChild(licenseLink);
      }
      card.appendChild(art); card.appendChild(title); card.appendChild(desc); card.appendChild(button); card.appendChild(links);
      grid.appendChild(card);
    }
    byId("movieEmpty").style.display = grid.children.length ? "none" : "block";
  }
  function showMovieError(message) {
    byId("movieGrid").innerHTML = "";
    byId("movieEmpty").innerHTML = message;
    byId("movieEmpty").style.display = "block";
  }
  function loadMovies() {
    var request = new XMLHttpRequest();
    request.open("GET", "data/movies.json", true);
    request.onreadystatechange = function () {
      if (request.readyState !== 4) return;
      if (request.status < 200 || request.status >= 300) {
        showMovieError("Não foi possível carregar o catálogo de filmes.");
        return;
      }
      try {
        movieData = JSON.parse(request.responseText);
      } catch (error) {
        showMovieError("O catálogo de filmes contém JSON inválido.");
        return;
      }
      if (!movieData || typeof movieData.length !== "number") {
        showMovieError("O catálogo de filmes tem um formato inválido.");
        return;
      }
      renderMovies();
    };
    request.onerror = function () {
      showMovieError("Não foi possível carregar o catálogo de filmes.");
    };
    request.send(null);
  }
  loadMovies();
  var filters = document.querySelectorAll(".filter-chip"), i;
  for (i = 0; i < filters.length; i++) {
    filters[i].addEventListener("click", function () {
      var j;
      currentFilter = this.getAttribute("data-filter");
      for (j = 0; j < filters.length; j++) filters[j].className = "filter-chip";
      this.className = "filter-chip selected";
      renderMovies();
    }, false);
  }
  byId("movieGrid").addEventListener("click", function (e) {
    var t = e.target || e.srcElement, url;
    if (t && t.getAttribute) url = t.getAttribute("data-video-url");
    if (url) playVideo(url);
  }, false);

  function playVideo(url) {
    var video = byId("videoPlayer");
    byId("videoPlaceholder").style.display = "none";
    video.style.display = "block";
    video.src = url;
    try { video.load(); video.play(); } catch (e) {}
    var input = byId("videoUrl");
    if (input) input.value = url;
  }
  byId("playVideo").addEventListener("click", function () {
    var url = byId("videoUrl").value;
    if (!/^https?:\/\//i.test(url)) { alert("Digite um link direto começando com http:// ou https://."); return; }
    playVideo(url);
  }, false);

  var audioFiles = [], audioIndex = -1;
  function playTrack(index) {
    if (index < 0 || index >= audioFiles.length) return;
    audioIndex = index;
    var file = audioFiles[index], player = byId("audioPlayer");
    if (window.URL && window.URL.createObjectURL) {
      player.src = window.URL.createObjectURL(file);
      player.load();
      player.play();
    }
    byId("trackName").innerHTML = "";
    byId("trackName").appendChild(document.createTextNode(file.name));
    byId("trackStatus").innerHTML = "Faixa " + (index + 1) + " de " + audioFiles.length;
    renderTracks();
  }
  function renderTracks() {
    var list = byId("trackList"), i, li, name, btn;
    list.innerHTML = "";
    for (i = 0; i < audioFiles.length; i++) {
      li = make("li", "");
      name = make("span", "", audioFiles[i].name);
      btn = make("button", "", "TOCAR");
      btn.type = "button"; btn.setAttribute("data-track", String(i));
      li.appendChild(name); li.appendChild(btn); list.appendChild(li);
    }
  }
  byId("audioFiles").addEventListener("change", function () {
    audioFiles = [];
    var files = this.files || [], i;
    for (i = 0; i < files.length; i++) if (files[i].type.indexOf("audio") === 0 || /\.(mp3|m4a|aac|wav|ogg)$/i.test(files[i].name)) audioFiles.push(files[i]);
    renderTracks();
    if (audioFiles.length) playTrack(0);
  }, false);
  byId("trackList").addEventListener("click", function (e) {
    var t = e.target || e.srcElement, index;
    if (t && t.getAttribute && t.getAttribute("data-track") !== null) {
      index = parseInt(t.getAttribute("data-track"), 10); playTrack(index);
    }
  }, false);

  byId("localFiles").addEventListener("change", function () {
    var files = this.files || [], out = byId("fileResults"), i, row, size;
    out.innerHTML = "";
    if (!files.length) { out.innerHTML = '<div class="empty-state">Nenhum arquivo selecionado.</div>'; return; }
    for (i = 0; i < files.length; i++) {
      size = files[i].size < 1048576 ? Math.round(files[i].size / 1024) + " KB" : (files[i].size / 1048576).toFixed(1) + " MB";
      row = make("div", "file-item");
      row.appendChild(make("span", "", files[i].name));
      row.appendChild(make("span", "", size));
      out.appendChild(row);
    }
  }, false);
}());