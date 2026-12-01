/* =====================================================================
   main.js — builds the project sections from data/projects.js and
   handles the small interactive bits:
     • lazy-loaded demo videos
     • placeholders for media that hasn't been added yet
     • the screenshot lightbox
     • fade-in on scroll
   You shouldn't need to edit this file to add or change projects.
   ===================================================================== */

(function () {
  "use strict";

  var SITE = window.SITE || {};
  var PROJECTS = window.PROJECTS || [];
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- helpers ---------- */

  // Makes text safe to put inside HTML.
  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function isExternal(url) {
    return /^https?:\/\//i.test(url);
  }

  function placeholderHTML(title, note, paths) {
    return (
      '<div class="placeholder" role="img" aria-label="Placeholder: ' + esc(title) + '">' +
        '<span class="placeholder-tag">Placeholder</span>' +
        '<span class="placeholder-title">' + esc(title) + "</span>" +
        (note ? '<span class="placeholder-alt">' + esc(note) + "</span>" : "") +
        paths.map(function (p) { return '<code class="placeholder-path">' + esc(p) + "</code>"; }).join("") +
      "</div>"
    );
  }

  /* ---------- project markup ---------- */

  function projectHTML(p, i) {
    var shots = p.screenshots || [];
    var links = p.links || [];
    var titleId = "project-" + p.slug + "-title";

    var shotsHTML = shots.map(function (s, j) {
      return (
        "<li>" +
          '<button class="shot" type="button" data-shot ' +
            'data-label="Screenshot ' + (j + 1) + '" ' +
            'aria-label="Enlarge screenshot ' + (j + 1) + ": " + esc(s.alt) + '">' +
            '<img src="' + esc(s.src) + '" alt="' + esc(s.alt) + '" loading="lazy" decoding="async">' +
          "</button>" +
        "</li>"
      );
    }).join("");

    var linksHTML = links.length
      ? '<div class="links">' + links.map(function (l) {
          var ext = isExternal(l.url);
          return (
            '<a class="btn-link" href="' + esc(l.url) + '"' +
              (ext ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" +
              esc(l.label) + ' <span aria-hidden="true">↗</span>' +
              (ext ? '<span class="sr-only"> (opens in a new tab)</span>' : "") +
            "</a>"
          );
        }).join("") + "</div>"
      : "";

    var video = p.video || {};

    return (
      '<article class="project reveal" id="' + esc(p.slug) + '" aria-labelledby="' + titleId + '" ' +
        'style="--aspect: ' + esc(p.aspect || "16 / 9") + '">' +

        '<header class="project-head">' +
          '<h3 class="project-title" id="' + titleId + '">' + esc(p.title) + "</h3>" +
        "</header>" +

        '<div class="project-body">' +
          '<div class="project-media">' +
            '<div class="media-frame" data-video-frame>' +
              '<video controls muted playsinline preload="none" ' +
                'data-src="' + esc(video.src) + '" data-poster="' + esc(video.poster) + '" ' +
                'aria-label="Demo video of ' + esc(p.title) + '"></video>' +
            "</div>" +
            (shots.length
              ? '<ul class="shots" style="--count: ' + shots.length + '" aria-label="Screenshots">' + shotsHTML + "</ul>"
              : "") +
          "</div>" +

          '<div class="project-info">' +
            '<p class="project-description">' + esc(p.description) + "</p>" +
            (p.summary ? '<p class="project-summary">' + esc(p.summary) + "</p>" : "") +
            ((p.highlights || []).length
              ? '<ul class="highlights">' +
                  p.highlights.map(function (h) { return "<li>" + esc(h) + "</li>"; }).join("") +
                "</ul>"
              : "") +
            linksHTML +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function renderProjects() {
    var container = document.querySelector("[data-projects]");
    if (!container) return;

    container.innerHTML = PROJECTS.map(projectHTML).join("");

    // Swap any screenshot that fails to load for a labelled placeholder.
    container.querySelectorAll(".shot img").forEach(function (img) {
      var swap = function () { showShotPlaceholder(img); };
      if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) swap();
      else img.addEventListener("error", swap, { once: true });
    });
  }

  function showShotPlaceholder(img) {
    var btn = img.closest(".shot");
    if (!btn) return;
    var box = document.createElement("div");
    box.className = "shot";
    box.innerHTML = placeholderHTML(btn.dataset.label, img.alt, [img.getAttribute("src")]);
    btn.replaceWith(box);
  }

  function showVideoPlaceholder(video) {
    var frame = video.closest("[data-video-frame]");
    if (!frame) return;
    frame.innerHTML = placeholderHTML(
      "Demo video",
      "A short muted screen recording (10–20 seconds), plus a poster image shown before it plays.",
      [video.dataset.src || "(no video path set)", video.dataset.poster].filter(Boolean)
    );
  }

  /* ---------- lazy videos ---------- */

  function setupVideos() {
    var videos = document.querySelectorAll("video[data-src]");
    if (!videos.length) return;

    function load(video) {
      if (video.dataset.loaded) return;
      video.dataset.loaded = "true";
      if (!video.dataset.src) return showVideoPlaceholder(video);

      video.addEventListener("error", function () { showVideoPlaceholder(video); }, { once: true });
      if (video.dataset.poster) video.poster = video.dataset.poster;
      video.preload = "metadata";
      video.src = video.dataset.src;
    }

    if (!("IntersectionObserver" in window)) {
      videos.forEach(load);
      return;
    }

    // Start loading a video shortly before it scrolls into view…
    var loader = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          load(entry.target);
          loader.unobserve(entry.target);
        }
      });
    }, { rootMargin: "300px 0px" });

    // …and pause it if it's playing when you scroll away.
    var pauser = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting && !entry.target.paused) entry.target.pause();
      });
    });

    videos.forEach(function (v) {
      loader.observe(v);
      pauser.observe(v);
    });
  }

  /* ---------- scroll reveal ---------- */

  function setupReveal() {
    var items = document.querySelectorAll(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- lightbox ---------- */

  function setupLightbox() {
    var dialog = document.querySelector("[data-lightbox]");
    if (!dialog || typeof dialog.showModal !== "function") return;

    var bigImg = dialog.querySelector("[data-lightbox-img]");
    var images = [];
    var index = 0;
    var opener = null;

    function show() {
      var img = images[index];
      bigImg.src = img.currentSrc || img.src;
      bigImg.alt = img.alt;
      dialog.toggleAttribute("data-single", images.length < 2);
    }

    function step(dir) {
      index = (index + dir + images.length) % images.length;
      show();
    }

    document.addEventListener("click", function (e) {
      var btn = e.target.closest("button.shot");
      if (!btn) return;
      var project = btn.closest(".project");
      images = Array.prototype.map.call(project.querySelectorAll("button.shot img"), function (i) { return i; });
      index = Math.max(0, images.indexOf(btn.querySelector("img")));
      opener = btn;
      show();
      dialog.showModal();
    });

    dialog.querySelector("[data-lightbox-close]").addEventListener("click", function () { dialog.close(); });
    dialog.querySelector("[data-lightbox-prev]").addEventListener("click", function () { step(-1); });
    dialog.querySelector("[data-lightbox-next]").addEventListener("click", function () { step(1); });

    dialog.addEventListener("keydown", function (e) {
      if (images.length < 2) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    });

    // Clicking the dark area around the image closes it.
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog || e.target.classList.contains("lightbox-inner")) dialog.close();
    });

    dialog.addEventListener("close", function () {
      bigImg.removeAttribute("src");
      if (opener && document.contains(opener)) opener.focus();
    });
  }

  /* ---------- tabs (About / Projects) ---------- */

  function setupTabs() {
    var list = document.querySelector("[data-tabs]");
    if (!list) return;

    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });

    function select(i, options) {
      options = options || {};
      tabs.forEach(function (tab, j) {
        var active = i === j;
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
        panels[j].hidden = !active;
      });
      if (options.focus) tabs[i].focus();
      if (options.updateUrl) history.replaceState(null, "", "#" + tabs[i].dataset.hash);
    }

    function scrollToEl(el) {
      // offsetTop ignores the slide-in animation offset, so we land exactly
      var top = 0;
      for (var node = el; node; node = node.offsetParent) top += node.offsetTop;
      window.scrollTo({ top: top, behavior: "instant" });
    }

    // Open the right tab for the address:
    //   #about / #projects       -> that tab
    //   #<project-slug>          -> Projects tab, scrolled to that project
    function fromHash() {
      var id = decodeURIComponent(location.hash.slice(1));
      if (!id) return false;
      for (var i = 0; i < tabs.length; i++) {
        if (tabs[i].dataset.hash === id) {
          select(i);
          window.scrollTo({ top: 0, behavior: "instant" });
          return true;
        }
      }
      var target = document.getElementById(id);
      for (var j = 0; target && j < panels.length; j++) {
        if (panels[j].contains(target)) {
          select(j);
          scrollToEl(target);
          // the browser may do its own jump after loading; correct it once more
          window.addEventListener("load", function () { scrollToEl(target); }, { once: true });
          return true;
        }
      }
      return false;
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () {
        select(i, { updateUrl: true });
        window.scrollTo(0, 0);
      });
    });

    // Arrow keys / Home / End move between tabs
    list.addEventListener("keydown", function (e) {
      var i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      var next = null;
      if (e.key === "ArrowRight") next = (i + 1) % tabs.length;
      if (e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
      if (e.key === "Home") next = 0;
      if (e.key === "End") next = tabs.length - 1;
      if (next === null) return;
      e.preventDefault();
      select(next, { focus: true, updateUrl: true });
    });

    window.addEventListener("hashchange", fromHash);

    list.hidden = false;
    document.documentElement.classList.add("tabs-ready");
    if (!fromHash()) select(0);
  }

  /* ---------- header tagline + links ---------- */

  function renderTagline() {
    var el = document.querySelector("[data-tagline]");
    if (!el) return;
    var text = (SITE.tagline || "").trim();
    el.textContent = text;
    el.hidden = !text;
  }

  function renderLinks() {
    var links = SITE.links || [];
    var wrap = document.querySelector("[data-links]");
    var list = document.querySelector("[data-links-list]");
    if (!wrap || !list || !links.length) return;

    list.innerHTML = links.map(function (l) {
      var ext = isExternal(l.url);
      return (
        '<li><a class="text-link" href="' + esc(l.url) + '"' +
          (ext ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" +
          esc(l.label) + ' <span aria-hidden="true">↗</span>' +
          (ext ? '<span class="sr-only"> (opens in a new tab)</span>' : "") +
        "</a></li>"
      );
    }).join("");
    wrap.hidden = false;
  }

  /* ---------- go ---------- */

  renderTagline();
  renderLinks();
  renderProjects();
  setupTabs();
  setupReveal();
  setupVideos();
  setupLightbox();
})();
