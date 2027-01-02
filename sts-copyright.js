/* Shared copyright footer injector.
   Include this file and sts-copyright.css on every page. The script finds its
   own URL so the same tags work from the site root or from a nested folder.
   Pages that already have an older copyright line are updated in place. */
(function () {
  if (window.__stsCopyrightMounted) return;
  window.__stsCopyrightMounted = true;

  var TERMS_URL = "https://seethesystems.com/terms.html";
  var UI_SELECTORS = [
    ".panel",
    ".hud > *",
    ".footer",
    ".matrix-card",
    ".caption",
    ".readout",
    ".plot",
    ".plots",
    ".lesson",
    ".lesson-mark",
    ".stage-heading",
    ".stage-label",
    ".reading",
    ".graph",
    ".corner",
    "#gallery .cell",
    ".hud",
    ".rail",
    ".cap",
    "video[controls]"
  ];

  function scriptEl() {
    var current = document.currentScript;
    if (current && current.src) return current;
    var nodes = document.querySelectorAll('script[src*="sts-copyright.js"]');
    return nodes.length ? nodes[nodes.length - 1] : null;
  }

  function assetBase() {
    var script = scriptEl();
    if (!script || !script.src) return "./";
    return script.src.replace(/sts-copyright\.js(?:[?#].*)?$/, "");
  }

  function isOverlayPage() {
    if (document.getElementById("app")) return true;
    if (document.body && document.body.hasAttribute("data-sts-overlay")) return true;
    return false;
  }

  function visibleRect(el) {
    if (!el) return null;
    var style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") return null;
    if (Number(style.opacity) === 0) return null;
    var rect = el.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return null;
    return rect;
  }

  function overlapArea(a, b, pad) {
    var left = Math.max(a.left, b.left - pad);
    var right = Math.min(a.right, b.right + pad);
    var top = Math.max(a.top, b.top - pad);
    var bottom = Math.min(a.bottom, b.bottom + pad);
    var w = right - left;
    var h = bottom - top;
    return w > 0 && h > 0 ? w * h : 0;
  }

  function collectUiRects() {
    var rects = [];
    for (var i = 0; i < UI_SELECTORS.length; i++) {
      var nodes = document.querySelectorAll(UI_SELECTORS[i]);
      for (var j = 0; j < nodes.length; j++) {
        var rect = visibleRect(nodes[j]);
        if (rect) rects.push(rect);
      }
    }
    return rects;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function scoreBox(box, uiRects) {
    var overlap = 0;
    for (var i = 0; i < uiRects.length; i++) {
      overlap += overlapArea(box, uiRects[i], 4);
    }
    return overlap;
  }

  function findSlot(width, height, uiRects) {
    var pad = 8;
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var maxLeft = Math.max(pad, vw - width - pad);
    var maxTop = Math.max(pad, vh - height - pad);
    var xs = [
      { name: "center", left: clamp((vw - width) / 2, pad, maxLeft) },
      { name: "right", left: clamp(vw - width - pad, pad, maxLeft) },
      { name: "left", left: clamp(pad, pad, maxLeft) }
    ];
    var best = null;
    var bestScore = Infinity;

    for (var top = maxTop; top >= pad; top -= 6) {
      for (var i = 0; i < xs.length; i++) {
        var candidate = {
          name: (top > vh * 0.55 ? "bottom-" : top < vh * 0.28 ? "top-" : "mid-") + xs[i].name,
          left: xs[i].left,
          top: clamp(top, pad, maxTop)
        };
        var box = {
          left: candidate.left,
          top: candidate.top,
          right: candidate.left + width,
          bottom: candidate.top + height
        };
        var score = scoreBox(box, uiRects);
        if (score === 0) return candidate;
        if (score < bestScore) {
          best = candidate;
          bestScore = score;
        }
      }
    }

    return best || { name: "bottom-center", left: clamp((vw - width) / 2, pad, maxLeft), top: maxTop };
  }

  function placeOverlay(footer) {
    footer.style.left = "8px";
    footer.style.right = "8px";
    footer.style.top = "auto";
    footer.style.bottom = "max(8px, env(safe-area-inset-bottom))";
    footer.style.width = "auto";
    footer.removeAttribute("data-sts-place");

    var inner = footer.querySelector(".sts-legal-inner");
    if (!inner) return;

    var width = Math.ceil(inner.getBoundingClientRect().width);
    var height = Math.ceil(inner.getBoundingClientRect().height);
    if (!width || !height) return;

    var slot = findSlot(width, height, collectUiRects());
    footer.setAttribute("data-sts-place", slot.name);
    footer.style.left = slot.left + "px";
    footer.style.right = "auto";
    footer.style.top = slot.top + "px";
    footer.style.bottom = "auto";
    footer.style.width = width + "px";
    footer.style.justifyContent = "center";
  }

  function fillInner(inner) {
    var base = assetBase();

    function addText(text) {
      var span = document.createElement("span");
      span.textContent = text;
      inner.appendChild(span);
    }

    function addSep() {
      var sep = document.createElement("span");
      sep.className = "sts-legal-sep";
      sep.setAttribute("aria-hidden", "true");
      sep.textContent = "·";
      inner.appendChild(sep);
    }

    function addLink(href, label) {
      var link = document.createElement("a");
      link.href = href;
      link.textContent = label;
      inner.appendChild(link);
    }

    addText("© 2026–2027 Virgil Renfroe");
    addSep();
    addText("See the Systems");
    addSep();
    addText("All rights reserved");
    addSep();
    addLink(TERMS_URL, "Terms");
    addSep();
    addLink(base + "credits.html", "Credits");
  }

  function buildFooter(mode) {
    var footer = document.createElement("footer");
    footer.className = "sts-legal " + (mode === "overlay" ? "sts-legal-overlay" : "sts-legal-flow");
    footer.setAttribute("role", "contentinfo");

    var inner = document.createElement("div");
    inner.className = "sts-legal-inner";
    fillInner(inner);
    footer.appendChild(inner);
    return footer;
  }

  function updateExistingCopy(node) {
    node.classList.add("sts-legal");
    node.removeAttribute("style");
    node.textContent = "";
    var inner = document.createElement("span");
    inner.className = "sts-legal-inner";
    fillInner(inner);
    node.appendChild(inner);
  }

  function mountOverlay(footer) {
    document.body.appendChild(footer);
    placeOverlay(footer);

    var scheduled = false;
    function schedulePlace() {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(function () {
        scheduled = false;
        placeOverlay(footer);
      });
    }

    window.addEventListener("resize", schedulePlace);
    window.addEventListener("orientationchange", schedulePlace);
    document.addEventListener("click", schedulePlace, true);

    if (window.MutationObserver) {
      var observer = new MutationObserver(schedulePlace);
      var panel = document.querySelector(".panel");
      if (panel) {
        observer.observe(panel, { attributes: true, attributeFilter: ["class"] });
      }
      observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    }

    window.setTimeout(schedulePlace, 50);
    window.setTimeout(schedulePlace, 400);
  }

  function mount() {
    if (document.querySelector(".sts-legal")) return;

    var existing = document.querySelector(".sts-copy");
    if (existing) {
      updateExistingCopy(existing);
      return;
    }

    var overlay = isOverlayPage();
    var footer = buildFooter(overlay ? "overlay" : "flow");

    if (overlay) {
      mountOverlay(footer);
    } else {
      var wrap = document.querySelector(".wrap");
      (wrap || document.body).appendChild(footer);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
