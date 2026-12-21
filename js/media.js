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

  var discoveryCategory = "anime";
  function setDiscoveryStatus(message) {
    byId("discoveryStatus").innerHTML = "";
    byId("discoveryStatus").appendChild(document.createTextNode(message));
  }
  function getDiscoveryUrl(category, query) {
    var safeQuery = encodeURIComponent(query || "");
    if (category === "series") {
      return query ? "https://api.tvmaze.com/search/shows?q=" + safeQuery : "https://api.tvmaze.com/shows?page=0";
    }
    if (category === "movies") {
      var archiveQuery = "mediatype:movies";
      if (query) archiveQuery += " AND title:(" + query + ")";
      return "https://archive.org/advancedsearch.php?q=" + encodeURIComponent(archiveQuery) + "&fl[]=identifier&fl[]=title&fl[]=description&rows=24&page=1&output=json";
    }
    return query
      ? "https://api.jikan.moe/v4/anime?q=" + safeQuery + "&limit=24&order_by=popularity&sort=desc"
      : "https://api.jikan.moe/v4/top/anime?limit=24";
  }
  function parseDiscoveryItems(category, responseText) {
    var data, source, i, item, result = [];
    try { data = JSON.parse(responseText); } catch (error) { return result; }
    if (category === "anime") {
      source = data.data || [];
      for (i = 0; i < source.length; i++) {
        item = source[i];
        result.push({
          title: item.title_english || item.title || "Anime",
          summary: item.synopsis || "Informações completas no catálogo Jikan.",
          image: item.images && item.images.jpg ? item.images.jpg.large_image_url : "",
          url: item.url || "https://myanimelist.net/anime.php",
          label: "Anime"
        });
      }
    } else if (category === "series") {
      source = Array.isArray(data) ? data : [];
      for (i = 0; i < source.length; i++) {
        item = source[i].show ? source[i].show : source[i];
        result.push({
          title: item.name || "Série",
          summary: item.summary ? item.summary.replace(/<[^>]+>/g, "") : "Informações completas no catálogo TVMaze.",
          image: item.image ? (item.image.medium || item.image.original || "") : "",
          url: item.url || "https://www.tvmaze.com/",
          label: "Série"
        });
      }
    } else {
      source = data.response && data.response.docs ? data.response.docs : [];
      for (i = 0; i < source.length; i++) {
        item = source[i];
        result.push({
          title: item.title || item.identifier || "Filme",
          summary: Array.isArray(item.description) ? item.description.join(" ") : (item.description || "Ver detalhes e disponibilidade no Internet Archive."),
          image: "https://archive.org/services/img/" + encodeURIComponent(item.identifier),
          url: "https://archive.org/details/" + encodeURIComponent(item.identifier),
          label: "Filme"
        });
      }
    }
    return result;
  }
  function renderDiscoveryItems(items) {
    var grid = byId("discoveryGrid"), i, item, card, poster, img, mark, info, label, title, summary, link;
    grid.innerHTML = "";
    if (!items.length) {
      setDiscoveryStatus("Nenhum título encontrado. Tente outro termo.");
      return;
    }
    setDiscoveryStatus(items.length + " títulos encontrados.");
    for (i = 0; i < items.length; i++) {
      item = items[i];
      card = make("a", "discovery-card");
      card.href = item.url;
      card.target = "_blank";
      card.rel = "noopener";
      card.style.webkitAnimationDelay = (i * 35) + "ms";
      card.style.animationDelay = (i * 35) + "ms";
      poster = make("div", "discovery-poster");
      if (item.image) {
        img = document.createElement("img");
        img.src = item.image;
        img.alt = item.title;
        poster.appendChild(img);
      } else {
        mark = make("span", "", "▶");
        poster.appendChild(mark);
      }
      info = make("div", "discovery-info");
      label = make("small", "", item.label);
      title = make("b", "", item.title);
      summary = make("p", "", item.summary);
      link = make("span", "provider-link", "Abrir fonte oficial →");
      info.appendChild(label); info.appendChild(title); info.appendChild(summary); info.appendChild(link);
      card.appendChild(poster); card.appendChild(info); grid.appendChild(card);
    }
  }
  function fallbackDiscoveryItems(category) {
    if (category === "series") {
      return [
        {title:"TVMaze", summary:"Catálogo público atualizado de séries, episódios e horários.", image:"", url:"https://www.tvmaze.com/shows", label:"Séries"},
        {title:"Doctor Who", summary:"Série disponível no catálogo público da TVMaze.", image:"", url:"https://www.tvmaze.com/shows/210/doctor-who", label:"Série"},
        {title:"The Office", summary:"Série disponível no catálogo público da TVMaze.", image:"", url:"https://www.tvmaze.com/shows/526/the-office", label:"Série"}
      ];
    }
    if (category === "movies") {
      return [
        {title:"Internet Archive", summary:"Acervo público de filmes, clássicos e conteúdo autorizado.", image:"", url:"https://archive.org/details/movies", label:"Filmes"},
        {title:"Big Buck Bunny", summary:"Curta aberto da Blender Foundation.", image:"", url:"https://archive.org/details/BigBuckBunny_328", label:"Filme"},
        {title:"Sintel", summary:"Filme aberto do projeto Blender.", image:"", url:"https://durian.blender.org/", label:"Filme"},
        {title:"Tears of Steel", summary:"Filme aberto do projeto Blender.", image:"", url:"https://mango.blender.org/", label:"Filme"}
      ];
    }
    return [
      {title:"Jikan / MyAnimeList", summary:"Catálogo público e atualizado de anime.", image:"", url:"https://myanimelist.net/anime.php", label:"Anime"},
      {title:"Fullmetal Alchemist: Brotherhood", summary:"Anime disponível no catálogo público Jikan.", image:"", url:"https://myanimelist.net/anime/5114/Fullmetal_Alchemist__Brotherhood", label:"Anime"},
      {title:"Cowboy Bebop", summary:"Anime disponível no catálogo público Jikan.", image:"", url:"https://myanimelist.net/anime/1/Cowboy_Bebop", label:"Anime"},
      {title:"Spirited Away", summary:"Filme de anime disponível no catálogo público Jikan.", image:"", url:"https://myanimelist.net/anime/199/Spirited_Away", label:"Anime"}
    ];
  }
  function showDiscoveryFallback(category) {
    var items = fallbackDiscoveryItems(category);
    renderDiscoveryItems(items);
    setDiscoveryStatus("Catálogo demonstrativo aberto; a conexão ao catálogo ao vivo não está disponível.");
  }
  function loadDiscovery(category, query) {
    var request = new XMLHttpRequest(), cacheKey = "echoryn-discovery-" + category + "-" + (query || "");
    discoveryCategory = category;
    setDiscoveryStatus(query ? "Buscando..." : "Carregando catálogo...");
    try {
      var cached = localStorage.getItem(cacheKey);
      if (cached) {
        var cachedTime = parseInt(localStorage.getItem(cacheKey + "-time"), 10) || 0;
        if (new Date().getTime() - cachedTime < 3600000) {
          renderDiscoveryItems(JSON.parse(cached));
        }
      }
    } catch (cacheError) {}
    request.open("GET", getDiscoveryUrl(category, query), true);
    request.onreadystatechange = function () {
      if (request.readyState !== 4) return;
      if (request.status < 200 || request.status >= 300) {
        showDiscoveryFallback(category);
        return;
      }
      var items = parseDiscoveryItems(category, request.responseText);
      if (!items.length) {
        showDiscoveryFallback(category);
        return;
      }
      renderDiscoveryItems(items);
      try {
        localStorage.setItem(cacheKey, JSON.stringify(items));
        localStorage.setItem(cacheKey + "-time", String(new Date().getTime()));
      } catch (cacheError) {}
    };
    request.onerror = function () {
      showDiscoveryFallback(category);
    };
    request.timeout = 15000;
    request.ontimeout = request.onerror;
    request.send(null);
  }
  var discoveryTabs = byId("discoveryTabs").querySelectorAll("button"), discoveryTabIndex;
  for (discoveryTabIndex = 0; discoveryTabIndex < discoveryTabs.length; discoveryTabIndex++) {
    discoveryTabs[discoveryTabIndex].addEventListener("click", function () {
      var j;
      discoveryCategory = this.getAttribute("data-discovery");
      for (j = 0; j < discoveryTabs.length; j++) discoveryTabs[j].className = "filter-chip";
      this.className = "filter-chip selected";
      byId("discoverySearch").value = "";
      loadDiscovery(discoveryCategory, "");
    }, false);
  }
  byId("discoverySearchButton").addEventListener("click", function () {
    loadDiscovery(discoveryCategory, byId("discoverySearch").value.replace(/^\s+|\s+$/g, ""));
  }, false);
  byId("discoverySearch").addEventListener("keydown", function (event) {
    event = event || window.event;
    if ((event.keyCode || event.which) === 13) {
      if (event.preventDefault) event.preventDefault();
      loadDiscovery(discoveryCategory, this.value.replace(/^\s+|\s+$/g, ""));
    }
  }, false);
  loadDiscovery("anime", "");
}());