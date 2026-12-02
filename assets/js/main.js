function initThemeToggle() {
  const root = document.documentElement;
  const btn = document.getElementById("theme-toggle");
  if (!btn) return;

  btn.textContent = root.dataset.theme === "dark" ? "☀︎" : "⏾";

  btn.addEventListener("click", () => {
    const isDark = root.dataset.theme === "dark";
    root.dataset.theme = isDark ? "light" : "dark";
    localStorage.setItem("theme", root.dataset.theme);
    btn.textContent = isDark ? "⏾" : "☀︎";
  });
}

document.addEventListener("DOMContentLoaded", () => {

  document.addEventListener("click", async (event) => {
    const btn = event.target.closest(".copy-btn");
    if (!btn) return;
  
    const pre = btn.closest("pre");
    if (!pre) return;
  
    const code = pre.querySelector("code");
    if (!code) return;
  
    const text = code.innerText.trim();
  
    try {
      await navigator.clipboard.writeText(text);
  
      // Visual feedback
      const original = btn.textContent;
      btn.textContent = "✅ Copied";
      btn.disabled = true;
  
      setTimeout(() => {
        btn.textContent = original;
        btn.disabled = false;
      }, 1500);
    } catch (err) {
      console.error("Copy failed", err);
      btn.textContent = "❌ Error";
    }
  });

  initThemeToggle();

});


(function () {
  const top = document.querySelector('.admin-table-scroll-top');
  const topInner = document.querySelector('.admin-table-scroll-inner');
  const wrapper = document.querySelector('.admin-table-wrapper');
  const table = wrapper?.querySelector('.admin-table');

  if (!top || !topInner || !wrapper || !table) return;

  function updateWidth() {
    topInner.style.width = table.scrollWidth + 'px';
  }

  let syncing = false;

  top.addEventListener('scroll', () => {
    if (syncing) return;
    syncing = true;
    wrapper.scrollLeft = top.scrollLeft;
    syncing = false;
  });

  wrapper.addEventListener('scroll', () => {
    if (syncing) return;
    syncing = true;
    top.scrollLeft = wrapper.scrollLeft;
    syncing = false;
  });

  updateWidth();
  window.addEventListener('resize', updateWidth);

  if ('ResizeObserver' in window) {
    new ResizeObserver(updateWidth).observe(table);
  }
})();


document.addEventListener("DOMContentLoaded", function () {
  const summary = document.getElementById("article-summary");
  const toggle = document.getElementById("summary-toggle");

  if (summary && toggle) {
    toggle.addEventListener("click", function () {
      summary.classList.toggle("open");
    });
  }
});

document.addEventListener("DOMContentLoaded", function () {
  initSummary();
  initMoreIndex();
});

function initMoreIndex() {
  const morePanel = document.getElementById("index-more");
  if (!morePanel) return;

  const toggleBtn = document.getElementById("index-toggle");

  if (window.innerWidth >= 1100) {
    morePanel.classList.add("open");
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      morePanel.classList.toggle("open");
    });
  }

}

function initSummary() {
  const content = document.querySelector(".article-content");
  const summaryNav = document.getElementById("summary-content");
  const summaryPanel = document.getElementById("article-summary");

  if (!content || !summaryNav || !summaryPanel) return;

  const headings = content.querySelectorAll("h2, h3");

  if (headings.length < 2) return;

  headings.forEach((heading) => {
    if (!heading.id) {
      heading.id = slugify(heading.textContent);
    }
    const id = heading.id;

    const link = document.createElement("a");
    link.href = "#" + id;
    link.textContent = heading.textContent;

    if (heading.tagName === "H3") {
      link.style.paddingLeft = "1rem";
    }

    link.addEventListener("click", () => {
      if (window.innerWidth <= 1100) {
        summaryPanel.classList.remove("open");
      }
    });

    summaryNav.appendChild(link);
  });

  // Auto-open on large screens
  if (window.innerWidth >= 1100) {
    summaryPanel.classList.add("open");
  }
}

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "")
    .replace(/\s+/g, "-");
}

document.addEventListener("DOMContentLoaded", function () {
  initReslugFlash();
});

function initReslugFlash() {
  const form = document.querySelector('form[action="/admin/reslug"]');
  const flash = document.getElementById("flash-message");

  if (!form || !flash) return;

  form.addEventListener("submit", function (e) {

      e.preventDefault(); // ⬅️ stop immediate submission

      showFlashMessage("Build All to see changes");

      setTimeout(() => {
        form.submit(); // submit after delay
      }, 3000);

  });
}

function showFlashMessage(message) {
  const flash = document.getElementById("flash-message");
  if (!flash) return;

  flash.textContent = message;
  flash.classList.remove("hidden");

  setTimeout(() => {
    flash.classList.add("hidden");
  }, 3000);
}

document.addEventListener("DOMContentLoaded", function () {
  const progressBar = document.querySelector(".scroll-progress-bar");
  if (!progressBar) return;

  let ticking = false;

  function updateScrollProgress() {
    const scrollTop = window.scrollY;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    const progress = docHeight > 0
      ? scrollTop / docHeight
      : 0;

    progressBar.style.transform = `scaleX(${progress})`;
    ticking = false;
  }

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(updateScrollProgress);
      ticking = true;
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  updateScrollProgress();
});

//document.addEventListener("DOMContentLoaded", function () {
//
//  document.querySelectorAll(".code-tabs").forEach((tabs) => {
//    const buttons = tabs.querySelectorAll(".code-tab");
//    const panels = tabs.querySelectorAll(".code-tab-panel");
//  
//    buttons.forEach((button) => {
//      button.addEventListener("click", () => {
//        const target = button.dataset.tab;
//  
//        buttons.forEach((btn) => {
//          btn.classList.remove("active");
//        });
//  
//        panels.forEach((panel) => {
//          panel.classList.remove("active");
//        });
//  
//        button.classList.add("active");
//  
//        tabs
//          .querySelector(`[data-panel="${target}"]`)
//          .classList.add("active");
//      });
//    });
//  });
//
//});

document.addEventListener("DOMContentLoaded", function () {

  function setupPanelLoader(panel) {
    const images = panel.querySelectorAll("img");

    if (images.length === 0) {
      panel.classList.add("loaded");
      return;
    }

    let loadedCount = 0;

    function markOneImageDone() {
      loadedCount += 1;

      if (loadedCount === images.length) {
        panel.classList.add("loaded");
      }
    }

    images.forEach(function (img) {
      if (img.complete && img.naturalWidth > 0) {
        markOneImageDone();
      } else {
        img.addEventListener("load", markOneImageDone, { once: true });
        img.addEventListener("error", markOneImageDone, { once: true });
      }
    });
  }

  document.querySelectorAll(".code-tabs").forEach(function (tabs) {
    const buttons = tabs.querySelectorAll(".code-tab");
    const panels = tabs.querySelectorAll(".code-tab-panel");

    panels.forEach(function (panel) {
      setupPanelLoader(panel);
    });

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        const target = button.dataset.tab;

        buttons.forEach(function (btn) {
          btn.classList.remove("active");
        });

        panels.forEach(function (panel) {
          panel.classList.remove("active");
        });

        button.classList.add("active");

        const targetPanel = tabs.querySelector(`[data-panel="${target}"]`);

        if (targetPanel) {
          targetPanel.classList.add("active");
        }
      });
    });
  });

});

document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll("[data-matrix-tabs]").forEach(function (tabs) {
    const cells = tabs.querySelectorAll(".matrix-cell");
    const panels = tabs.querySelectorAll(".matrix-tab-panel");

    function markLoaded(panel) {
      panel.classList.add("loaded");
    }

    panels.forEach(function (panel) {
      const img = panel.querySelector("img.matrix-img");

      if (!img) {
        panel.classList.add("loaded");
        return;
      }

      if (img.complete && img.naturalWidth > 0) {
        markLoaded(panel);
      } else {
        img.addEventListener("load", function () {
          markLoaded(panel);
        });

        img.addEventListener("error", function () {
          panel.classList.add("loaded");
          panel.classList.add("load-error");
        });
      }
    });

    function setActive(row, col) {
      cells.forEach(function (cell) {
        const match =
          cell.dataset.row === row &&
          cell.dataset.col === col;

        cell.classList.toggle("active", match);
      });

      panels.forEach(function (panel) {
        const match =
          panel.dataset.row === row &&
          panel.dataset.col === col;

        panel.classList.toggle("active", match);
      });
    }

    cells.forEach(function (cell) {
      cell.addEventListener("click", function () {
        setActive(cell.dataset.row, cell.dataset.col);
      });
    });

    const initialCell = tabs.querySelector(".matrix-cell.active");

    if (initialCell) {
      setActive(initialCell.dataset.row, initialCell.dataset.col);
    } else {
      setActive("system", "readr");
    }
  });
});


document.addEventListener("DOMContentLoaded", function () {

  const containers = document.querySelectorAll(".lone-img-container");

  containers.forEach(function (container) {

    const imgs = container.querySelectorAll("img");

    if (imgs.length === 0) {
      container.classList.add("loaded");
      return;
    }

    let loadedCount = 0;

    function markOneImageDone() {
      loadedCount += 1;

      if (loadedCount === imgs.length) {
        container.classList.add("loaded");
      }
    }

    imgs.forEach(function (img) {
      if (img.complete && img.naturalWidth > 0) {
        markOneImageDone();
      } else {
        img.addEventListener("load", markOneImageDone, { once: true });
        img.addEventListener("error", markOneImageDone, { once: true });
      }
    });

  });

});



document.querySelectorAll(".image-carousel").forEach(carousel => {
    const slides = [...carousel.querySelectorAll(".carousel-slide")];

    slides.forEach((slide, index) => {
        const prev = slide.querySelector(".carousel-prev");
        const next = slide.querySelector(".carousel-next");

        prev.addEventListener("click", event => {
            event.preventDefault();

            const target = slides[(index - 1 + slides.length) % slides.length];

            carousel.scrollTo({
                left: target.offsetLeft - slides[0].offsetLeft,
                behavior: "instant"
            });
        });

        next.addEventListener("click", event => {
            event.preventDefault();

            const target = slides[(index + 1) % slides.length];

            carousel.scrollTo({
                left: target.offsetLeft - slides[0].offsetLeft,
                behavior: "instant"
            });
        });
    });
});

document.addEventListener("DOMContentLoaded", function () {

  const selector = document.querySelector(".subject-selector");
  if (!selector) return;

  const pills = [...selector.querySelectorAll(
    ".subject-pills .subject-pill"
  )];

  const prev = selector.querySelector("#subjects-prev");
  const next = selector.querySelector("#subjects-next");

  if (!prev || !next || pills.length === 0) return;

  const pageSize = 1;
  const totalPages = Math.ceil(pills.length / pageSize);

  // Create the page counter above the subject selector.
  const counter = document.createElement("div");
  counter.className = "subject-counter";
  counter.setAttribute("aria-live", "polite");
  
  selector.parentNode.insertBefore(counter, selector);

  // Start on the page containing the active subject.
  const activeIndex = pills.findIndex(pill =>
    pill.classList.contains("active")
  );

  let page = Math.floor(Math.max(activeIndex, 0) / pageSize);

  function renderSubjects() {
    const start = page * pageSize;
    const end = start + pageSize;

    counter.textContent = `${page + 1}/${totalPages}`;

    pills.forEach((pill, index) => {
      pill.hidden = index < start || index >= end;
    });

    prev.disabled = page === 0;
    next.disabled = page >= totalPages - 1;
  }

  prev.addEventListener("click", () => {
    if (page > 0) {
      page--;
      renderSubjects();
    }
  });

  next.addEventListener("click", () => {
    if (page < totalPages - 1) {
      page++;
      renderSubjects();
    }
  });

  renderSubjects();

});

(function () {
    function initLightbox() {
        const overlay = document.createElement("div");
        overlay.className = "image-lightbox";
        overlay.hidden = true;

        const enlarged = document.createElement("img");
        enlarged.alt = "";

        const frame = document.createElement("div");
        frame.className = "image-lightbox-frame";
        
        frame.appendChild(enlarged);
        overlay.appendChild(frame);

        document.body.appendChild(overlay);

        let previousOverflow = "";

        function closeLightbox() {
            if (overlay.hidden) return;

            overlay.hidden = true;
            enlarged.removeAttribute("src");
            document.body.style.overflow = previousOverflow;
        }

        document.addEventListener("click", event => {
            if (!overlay.hidden) {

                if (
                    event.target === overlay ||
                    event.target === frame ||
                    event.target === enlarged
                ) {
                    closeLightbox();
                }

                return;
            }

            const img = event.target.closest(
                ".portrait-light, .portrait-dark, .pixel-portrait img, .matrix-img, .thumbnail-img"
            );

            if (!img) return;

            enlarged.src = img.currentSrc || img.src;
            enlarged.alt = img.alt || "";

            enlarged.classList.toggle(
                "thumbnail-img",
                img.classList.contains("thumbnail-img")
            );

            previousOverflow = document.body.style.overflow;
            document.body.style.overflow = "hidden";

            overlay.hidden = false;
        });

        document.addEventListener("keydown", event => {
            if (event.key === "Escape") {
                closeLightbox();
            }
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initLightbox);
    } else {
        initLightbox();
    }
})();

/* ==========================================
   CLICKABLE ARTICLE HEADINGS
   ========================================== */

document.addEventListener("DOMContentLoaded", () => {

    const headings = document.querySelectorAll(
        ".article-content h1, " +
        ".article-content h2, " +
        ".article-content h3, " +
        ".article-content h4, " +
        ".article-content h5, " +
        ".article-content h6"
    );

    const usedIds = new Set(
        [...document.querySelectorAll("[id]")]
            .map(el => el.id)
    );

    headings.forEach(heading => {

        // Preserve existing heading IDs.
        if (!heading.id) {
            const base = heading.textContent
                .normalize("NFKD")
                .replace(/[\u0300-\u036f]/g, "")
                .toLowerCase()
                .trim()
                .replace(/[^\w\s-]/g, "")
                .replace(/\s+/g, "-") || "section";

            let id = base;
            let index = 2;

            while (usedIds.has(id)) {
                id = `${base}-${index++}`;
            }

            heading.id = id;
            usedIds.add(id);
        }

        // Avoid nested or duplicate links.
        if (heading.querySelector("a")) return;

        const link = document.createElement("a");
        link.href = "#" + heading.id;
        link.className = "heading-anchor";

        while (heading.firstChild) {
            link.appendChild(heading.firstChild);
        }

        heading.appendChild(link);
    });

});


document.addEventListener("DOMContentLoaded", () => {

    document.querySelectorAll("[data-matrix-tabs]").forEach(matrix => {

        const top = matrix.querySelector(".matrix-scroll-top");
        const topInner = matrix.querySelector(".matrix-scroll-inner");

        const wrapper = matrix.querySelector(".matrix-tabs-scroll");
        const grid = matrix.querySelector(".matrix-tabs-grid");

        if (!top || !topInner || !wrapper || !grid) return;

        function updateWidth() {
            topInner.style.width = wrapper.scrollWidth + "px";
            top.scrollLeft = wrapper.scrollLeft;
        }

        let syncing = false;

        // Top scrollbar -> Bottom scrollbar
        top.addEventListener("scroll", () => {
            if (syncing) return;

            syncing = true;
            wrapper.scrollLeft = top.scrollLeft;
            syncing = false;
        });

        // Bottom scrollbar -> Top scrollbar
        wrapper.addEventListener("scroll", () => {
            if (syncing) return;

            syncing = true;
            top.scrollLeft = wrapper.scrollLeft;
            syncing = false;
        });

        updateWidth();

        window.addEventListener("resize", updateWidth);

        if ("ResizeObserver" in window) {
            new ResizeObserver(updateWidth).observe(grid);
        }
    });

});


document.addEventListener("DOMContentLoaded", () => {

    const trigger = document.getElementById("home-search-trigger");
    const dialog = document.getElementById("home-search-dialog");
    const closeButton = document.getElementById("home-search-close");
    const input = document.getElementById("home-search-input");
    const form = document.getElementById("home-search-form");
    const results = document.getElementById("home-search-results");
    const status = document.getElementById("home-search-status");

    if (!trigger || !dialog || !input || !form || !results || !status) {
        return;
    }

    const normalize = text =>
        text.toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");

    const articles = [...document.querySelectorAll(".doc-card")]
        .map(card => {
    
            const link = card.matches("a[href]")
                ? card
                : card.querySelector("a.btn[href], h3 a[href], a[href]");
    
            const title = card.querySelector("h3")?.textContent.trim() || "";
            const category = card.querySelector(".subject-bookmark")?.textContent.trim() || "";
            const description = card.querySelector("p")?.textContent.trim() || "";
    
            return {
                title,
                category,
                description,
                href: link?.getAttribute("href") || "",
    
                // Precomputed search fields
                searchTitle: normalize(title),
                searchCategory: normalize(category),
                searchDescription: normalize(description)
            };
        })
        .filter(article => article.title && article.href);

    function findArticles(query) {
        const words = normalize(query.trim())
            .split(/\s+/)
            .filter(Boolean);
    
        if (words.length === 0) {
            return articles;
        }
    
        return articles
            .map(article => {
                const title = article.searchTitle;
                const category = article.searchCategory;
                const description = article.searchDescription;
    
                let score = 0;
    
                for (const word of words) {
                    const inTitle = title.includes(word);
                    const inCategory = category.includes(word);
                    const inDescription = description.includes(word);
    
                    // Every word must match at least one field.
                    if (!inTitle && !inCategory && !inDescription) {
                        return null;
                    }
    
                    if (inTitle) score += 8;
                    if (inCategory) score += 4;
                    if (inDescription) score += 2;
                }
    
                return { ...article, score };
            })
            .filter(Boolean)
            .sort((a, b) => b.score - a.score);
    }

    function appendHighlightedText(element, text, query) {
        const words = [...new Set(
            normalize(query).split(/\s+/).filter(Boolean)
        )];
    
        if (!words.length) {
            element.textContent = text;
            return;
        }
    
        const escapeRegex = word =>
            word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    
        const regex = new RegExp(
            words.sort((a, b) => b.length - a.length)
                .map(escapeRegex)
                .join("|"),
            "g"
        );
    
        const normalizedText = normalize(text);
        let cursor = 0;
    
        for (const match of normalizedText.matchAll(regex)) {
            const start = match.index;
            const end = start + match[0].length;
    
            element.append(document.createTextNode(
                text.slice(cursor, start)
            ));
    
            const mark = document.createElement("mark");
            mark.textContent = text.slice(start, end);
    
            element.append(mark);
            cursor = end;
        }
    
        element.append(document.createTextNode(text.slice(cursor)));
    }

    function renderResults() {
        const query = input.value.trim();
        const matches = findArticles(query);

        results.replaceChildren();

        const visible = matches.slice(0, 8);

        status.textContent = query
            ? `${matches.length} MATCHING ARTICLE${matches.length === 1 ? "" : "S"}`
            : `RECENT ARTICLES · ${articles.length} INDEXED`;

        if (visible.length === 0) {
            const empty = document.createElement("li");

            empty.className = "home-search-empty";
            empty.textContent = "NO RESULTS FOUND :(";

            results.appendChild(empty);
            return;
        }

        for (const article of visible) {

            const item = document.createElement("li");
            item.className = "home-search-result";

            const link = document.createElement("a");
            link.href = article.href;

            const title = document.createElement("span");
            title.className = "home-search-result-title";
            // title.textContent = article.title;
            appendHighlightedText(title, article.title, query);

            const category = document.createElement("span");
            category.className = "home-search-result-category";
            //category.textContent = article.category;
            appendHighlightedText(category, article.category, query);

            const description = document.createElement("span");
            description.className = "home-search-result-description";
            //description.textContent = article.description;
            appendHighlightedText(description, article.description, query);

            link.append(title, category, description);
            item.appendChild(link);
            results.appendChild(item);
        }
    }

    let selectedIndex = -1;
    
    function selectResult(index) {
        const links = [
            ...results.querySelectorAll(".home-search-result a")
        ];
    
        if (links.length === 0) {
            selectedIndex = -1;
            return;
        }
    
        // Wrap around at the beginning and end.
        selectedIndex = (index + links.length) % links.length;
    
        links.forEach((link, i) => {
            link.classList.toggle("is-selected", i === selectedIndex);
        });
    
        links[selectedIndex].scrollIntoView({
            block: "nearest"
        });
    }

    input.addEventListener("keydown", event => {
        if (event.key === "ArrowDown") {
            event.preventDefault();
            selectResult(selectedIndex + 1);
        }
    
        if (event.key === "ArrowUp") {
            event.preventDefault();
            selectResult(selectedIndex - 1);
        }
    });

    function openSearch() {
        if (dialog.open) return;

        input.value = "";
        renderResults();

        dialog.showModal();
        input.focus({ preventScroll: true });
    }

    function closeSearch() {
        if (dialog.open) {
            dialog.close();
        }
    }

    // Open / close

    trigger.addEventListener("click", openSearch);
    closeButton.addEventListener("click", closeSearch);

    // Instant search while typing.

    input.addEventListener("input", renderResults);

    // Enter opens the first matching article.

    form.addEventListener("submit", event => {
        event.preventDefault();

        const first = results.querySelector("a[href]");

        if (first) {
            window.location.href = first.href;
        }
    });

    // Click outside the window to close.

    dialog.addEventListener("click", event => {
        if (event.target === dialog) {
            closeSearch();
        }
    });

    // Keyboard shortcuts: / and Ctrl+K / Cmd+K

    document.addEventListener("keydown", event => {

        const target = event.target;

        const isTyping =
            target instanceof HTMLElement &&
            (
                target.isContentEditable ||
                ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
            );

        const shortcut =
            event.key === "/" ||
            ((event.ctrlKey || event.metaKey) &&
                event.key.toLowerCase() === "k");

        if (shortcut && !isTyping && !dialog.open) {
            event.preventDefault();
            openSearch();
        }
    });
});

document.addEventListener("DOMContentLoaded", () => {

    const mascot = document.getElementById("juju-welcome");
    const closeButton = document.getElementById("juju-close");

    if (!mascot || !closeButton) return;

    const STORAGE_KEY = "juju-welcome-seen";

    const VISIBLE_DURATION = 5000;
    const EXIT_DURATION = 500;

    let exitTimer = null;
    let removeTimer = null;
    let leaving = false;

    // Display only once per browser session.
    // Storage can occasionally be disabled by the browser.

    try {
        if (sessionStorage.getItem(STORAGE_KEY) === "1") {
            return;
        }

        sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
        // Continue without session persistence.
    }

    function showJuju() {
        mascot.hidden = false;
        mascot.classList.add("is-visible");

        exitTimer = setTimeout(hideJuju, VISIBLE_DURATION);
    }

    function hideJuju() {
        if (leaving) return;

        leaving = true;

        clearTimeout(exitTimer);

        mascot.classList.add("is-leaving");

        removeTimer = setTimeout(() => {
            mascot.hidden = true;
            mascot.classList.remove("is-visible", "is-leaving");
        }, EXIT_DURATION);
    }

    closeButton.addEventListener("click", hideJuju);

    showJuju();

});


function fitCardDescriptions() {
    document.querySelectorAll(".doc-card p").forEach(p => {

        // Reset previous adjustments
        p.style.display = "";
        p.style.webkitBoxOrient = "";
        p.style.webkitLineClamp = "";
        p.style.flexShrink = "";

        // Measure available height
        const height = p.getBoundingClientRect().height;
        const lineHeight = parseFloat(getComputedStyle(p).lineHeight);

        // Calculate how many complete lines fit
        const lines = Math.floor(height / lineHeight);

        if (lines < 1) {
            p.style.display = "none";
            return;
        }

        // Show only complete lines
        p.style.display = "-webkit-box";
        p.style.webkitBoxOrient = "vertical";
        p.style.webkitLineClamp = String(lines);
        p.style.flexShrink = "0";
    });
}

// Initial calculation
window.addEventListener("load", fitCardDescriptions);

// Recalculate when screen size changes
window.addEventListener("resize", fitCardDescriptions);

// Recalculate when web fonts finish loading
document.fonts.ready.then(fitCardDescriptions);

document.addEventListener("DOMContentLoaded", () => {
    const article = document.querySelector(".article-content");
    const input = document.getElementById("article-search-input");
    const results = document.getElementById("article-search-results");

    if (!article || !input || !results) return;

    const PAGE_SIZE = 50;
    const HIGHLIGHT_NAME = "article-search-match";

    // Index the rendered article text just once.
    const text = article.innerText.replace(/\s+/g, " ").trim();

    let matches = [];
    let selected = -1;
    let visibleCount = PAGE_SIZE;
    let usedSelection = false;

    const escapeRegex = value =>
        value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    function clearHighlight() {
        if (CSS.highlights) {
            CSS.highlights.delete(HIGHLIGHT_NAME);
        }

        if (usedSelection) {
            window.getSelection()?.removeAllRanges();
            usedSelection = false;
        }
    }

    /* ------------------------------------------
       FIND THE NTH OCCURRENCE IN THE REAL DOM

       Called only when selecting a result.
       No permanent DOM-to-text index required.
       ------------------------------------------ */

    function findRange(ordinal, phrase) {
        const needle = phrase.toLowerCase();

        const walker = document.createTreeWalker(
            article,
            NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT
        );

        const blockSelector = [
            "div", "section", "article", "p", "pre",
            "li", "blockquote", "figure", "figcaption",
            "h1", "h2", "h3", "h4", "h5", "h6",
            "table", "tr", "td", "th"
        ].join(",");

        let buffer = "";
        let positions = [];
        let lastWasSpace = true;
        let previousBlock = null;
        let count = 0;

        function feed(char, node, offset) {
            char = /\s/.test(char) ? " " : char;

            // Collapse consecutive whitespace.
            if (char === " " && lastWasSpace) return null;

            lastWasSpace = char === " ";

            buffer += char.toLowerCase();
            positions.push({ node, offset });

            if (buffer.length > needle.length) {
                buffer = buffer.slice(-needle.length);
                positions.shift();
            }

            if (buffer !== needle) return null;

            if (count++ === ordinal) {
                const first = positions[0];
                const last = positions[positions.length - 1];

                const range = document.createRange();

                range.setStart(first.node, first.offset);
                range.setEnd(last.node, last.offset + 1);

                return range;
            }

            // Match non-overlapping occurrences, like matchAll().
            buffer = "";
            positions = [];

            return null;
        }

        let node;

        while ((node = walker.nextNode())) {
            if (node.nodeType === Node.ELEMENT_NODE) { // IF it's an HTML node we skipthe iteration
                if (node.tagName === "BR") {
                    if (node.getClientRects().length) {
                        feed(" ", node, 0);
                    }
                }
                continue;
            }

            const parent = node.parentElement;

            if (!parent || !node.nodeValue) continue;

            // Skip hidden and non-content elements.
            if (parent.closest(
                "script, style, template, noscript, " +
                "[hidden], [aria-hidden='true']"
            )) continue;

            if (!parent.getClientRects().length) continue;

            const block = parent.closest(blockSelector);

            // Separate distinct content blocks.
            if (previousBlock && block !== previousBlock) {
                feed(" ", node, 0);
            }

            previousBlock = block;

            for (let i = 0; i < node.nodeValue.length; i++) {
                const range = feed(node.nodeValue[i], node, i);

                if (range) return range;
            }
        }

        return null;
    }

    /* ------------------------------------------
       SCROLL TO THE EXACT MATCH

       Handles nested scrollable code blocks.
       ------------------------------------------ */

    function scrollToRange(range) {
        const getRect = () =>
            range.getClientRects()[0] ||
            range.getBoundingClientRect();

        let element = range.startContainer.parentElement;

        while (
            element &&
            element !== document.body &&
            element !== document.documentElement
        ) {
            const style = getComputedStyle(element);
            const box = element.getBoundingClientRect();
            const rect = getRect();
            const margin = 12;

            if (
                /auto|scroll|hidden|overlay/.test(style.overflowY) &&
                element.scrollHeight > element.clientHeight
            ) {
                if (rect.top < box.top + margin) {
                    element.scrollTop += rect.top - box.top - margin;
                } else if (rect.bottom > box.bottom - margin) {
                    element.scrollTop += rect.bottom - box.bottom + margin;
                }
            }

            if (
                /auto|scroll|hidden|overlay/.test(style.overflowX) &&
                element.scrollWidth > element.clientWidth
            ) {
                if (rect.left < box.left + margin) {
                    element.scrollLeft += rect.left - box.left - margin;
                } else if (rect.right > box.right - margin) {
                    element.scrollLeft += rect.right - box.right + margin;
                }
            }

            element = element.parentElement;
        }

        const rect = getRect();

        window.scrollBy({
            top: rect.top - window.innerHeight * 0.25,
            behavior: "auto"
        });
    }

    /* ------------------------------------------
       NAVIGATE AND HIGHLIGHT
       ------------------------------------------ */

    function goTo(index) {
        const match = matches[index];
        if (!match) return;

        // Only now do we examine the DOM.
        const range = findRange(index, input.value.trim().replace(/\s+/g, " "));

        if (!range) return;

        selected = index;

        clearHighlight();

        if (CSS.highlights && typeof Highlight !== "undefined") {
            CSS.highlights.set(
                HIGHLIGHT_NAME,
                new Highlight(range)
            );
        } else {
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
            usedSelection = true;
        }

        scrollToRange(range);

        results.querySelectorAll(".summary-search-result")
            .forEach((button, i) => {
                button.classList.toggle("is-selected", i === index);
            });
    }

    /* ------------------------------------------
       RENDER SEARCH RESULTS
       ------------------------------------------ */

    function render() {
        results.replaceChildren();
        results.hidden = false;

        const count = document.createElement("div");
        count.className = "summary-search-count";
        count.textContent = `${matches.length} occurrence(s)`;
        results.append(count);

        matches.slice(0, visibleCount).forEach((match, index) => {
            const button = document.createElement("button");

            button.type = "button";
            button.className = "summary-search-result";

            if (index === selected) {
                button.classList.add("is-selected");
            }

            const from = Math.max(0, match.start - 60);
            const to = Math.min(text.length, match.end + 60);

            const before =
                (from > 0 ? "…" : "") +
                text.slice(from, match.start);

            const highlighted = text.slice(match.start, match.end);

            const after =
                text.slice(match.end, to) +
                (to < text.length ? "…" : "");

            button.append(document.createTextNode(before));

            const strong = document.createElement("strong");
            strong.textContent = highlighted;

            button.append(strong);
            button.append(document.createTextNode(after));

            button.addEventListener("click", () => goTo(index));

            results.append(button);
        });

        if (visibleCount < matches.length) {
            const more = document.createElement("button");

            more.type = "button";
            more.className = "summary-search-more";
            more.textContent = "Show more results";

            more.addEventListener("click", () => {
                visibleCount += PAGE_SIZE;
                render();
            });

            results.append(more);
        }
    }

    /* ------------------------------------------
       SEARCH THE SINGLE TEXT STRING
       ------------------------------------------ */

    function search() {
        const query = input.value.trim();

        matches = [];
        selected = -1;
        visibleCount = PAGE_SIZE;

        clearHighlight();

        if (!query) {
            results.hidden = true;
            results.replaceChildren();
            return;
        }

        const pattern = query
            .split(/\s+/)
            .map(escapeRegex)
            .join("\\s+");

        const regex = new RegExp(pattern, "gi");

        for (const found of text.matchAll(regex)) {
            matches.push({
                start: found.index,
                end: found.index + found[0].length
            });
        }

        render();
    }

    input.addEventListener("input", search);

    /* ------------------------------------------
       KEYBOARD NAVIGATION
       ------------------------------------------ */

    input.addEventListener("keydown", event => {

        if (!matches.length) return;

        if (event.key === "Enter") {
            event.preventDefault();
            goTo(Math.max(0, selected));
            return;
        }

        if (event.key === "ArrowDown") {
            event.preventDefault();
            selected = Math.min(selected + 1, matches.length - 1);
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            selected = Math.max(selected - 1, 0);
        } else {
            return;
        }

        if (selected >= visibleCount) {
            visibleCount = selected + 1;
        }

        render();

        results.querySelector(".is-selected")?.scrollIntoView({
            block: "nearest",
            behavior: "auto"
        });
    });

    input.addEventListener("focus", () => {
        if (input.value.trim()) {
            results.hidden = false;
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key !== "Escape") return;
    
        if (!input.value && results.hidden) return;
    
        event.preventDefault();
    
        input.value = "";
        search();
        input.blur();
    });

});




/* ==========================================
   CHRISTMAS SEASON (December 1–26)
   ========================================== */

(function () {
    function initChristmasTheme() {
        const root = document.documentElement;
        let midnightTimer;

        const random = (min, max) =>
            min + Math.random() * (max - min);

        function updateChristmasTheme() {
            const now = new Date(2027, 0, 15);

            const active =
                now.getMonth() === 11 &&
                now.getDate() <= 26;

            root.classList.toggle("christmas-season", active);
            
            const isArticle = window.location.pathname.startsWith("/articles/");
            const snowActive = active && !isArticle;
            
            const existing = document.getElementById("christmas-snow");
            
            if (!snowActive) {
                existing?.remove();
            
            } else if (!existing) {

                const snow = document.createElement("div");

                snow.id = "christmas-snow";
                snow.className = "christmas-snow";
                snow.setAttribute("aria-hidden", "true");

                for (let i = 0; i < 36; i++) {
                    const flake = document.createElement("span");
                    flake.className = "christmas-flake";

                    const size = i % 3 === 0
                        ? random(8, 13)
                        : random(2, 5);

                    const duration = random(12, 28);

                    flake.style.setProperty("--flake-x", `${random(0, 100)}%`);
                    flake.style.setProperty("--flake-size", `${Math.round(size)}px`);
                    flake.style.setProperty("--flake-opacity", random(0.35, 0.65));
                    flake.style.setProperty("--flake-duration", `${duration}s`);
                    flake.style.setProperty("--flake-delay", `${-random(0, duration)}s`);
                    flake.style.setProperty("--flake-drift", `${random(-45, 45)}px`);

                    snow.appendChild(flake);
                }

                // Generate rare falling Santa hats
                for (let i = 0; i < 5; i++) {
                    const hat = document.createElement("span");
                
                    hat.className = "christmas-flake christmas-hat";
                
                    const size = random(18, 26);
                    const duration = random(55, 85);
                
                    hat.style.setProperty("--flake-x", `${random(0, 100)}%`);
                    hat.style.setProperty("--flake-size", `${Math.round(size)}px`);
                    hat.style.setProperty("--flake-opacity", random(0.75, 0.95));
                    hat.style.setProperty("--flake-duration", `${duration}s`);
                    hat.style.setProperty("--flake-delay", `${-random(0, duration)}s`);
                    hat.style.setProperty("--flake-drift", `${random(-60, 60)}px`);
                
                    snow.appendChild(hat);
                }

                // Generate flying Santa
                const santa = document.createElement("span");
                
                santa.className = "christmas-santa";
                
                function randomizeSanta() {
                    santa.style.setProperty(
                        "--santa-y", `${random(10, 90)}%`
                    );
                
                    santa.style.setProperty(
                        "--santa-duration", `${random(5, 8)}s`
                    );
                
                    santa.style.setProperty(
                        "--santa-delay", `${random(2, 8)}s`
                    );

                    santa.style.setProperty(
                        "--santa-drift-y", `${random(-40, 40)}px`
                    );

                    const rightToLeft = Math.random() < 0.5;

                    if (rightToLeft) {
                        santa.style.setProperty("--santa-from-x", "100vw");
                        santa.style.setProperty("--santa-to-x", "-160px");
                        santa.style.setProperty("--santa-scale-x", "-1");
                    } else {
                        santa.style.setProperty("--santa-from-x", "-160px");
                        santa.style.setProperty("--santa-to-x", "100vw");
                        santa.style.setProperty("--santa-scale-x", "1");
                    }

                }
                
                // Initialize the first flight
                randomizeSanta();
                
                // Randomize every subsequent flight
                santa.addEventListener("animationend", () => {
                    santa.style.animation = "none";
                
                    randomizeSanta();
                
                    // Force reflow
                    void santa.offsetWidth;
                
                    santa.style.animation = "";
                });
                
                snow.appendChild(santa);

                document.body.appendChild(snow);
            }

            // Automatically update at midnight
            const midnight = new Date(now);
            midnight.setHours(24, 0, 0, 0);

            clearTimeout(midnightTimer);

            midnightTimer = setTimeout(
                updateChristmasTheme,
                midnight - now
            );
        }

        updateChristmasTheme();

        document.addEventListener("visibilitychange", () => {
            if (!document.hidden) updateChristmasTheme();
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initChristmasTheme,
            { once: true }
        );
    } else {
        initChristmasTheme();
    }
})();


/* ==========================================
   ARTICLE CARD LOADING ANIMATION
   ========================================== */

(function () {
    document.addEventListener("click", (event) => {
        const card = event.target.closest("a.doc-card");

        if (!card || event.defaultPrevented) return;

        // Preserve opening articles in new tabs
        if (
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.altKey ||
            event.button !== 0
        ) return;

        if (card.target && card.target !== "_self") return;
        if (card.hasAttribute("download")) return;

        // Avoid duplicate loaders
        if (card.classList.contains("is-loading")) return;

        card.classList.add("is-loading");
        card.setAttribute("aria-busy", "true");

        const loader = document.createElement("span");

        loader.className = "doc-card-loader";
        loader.setAttribute("aria-hidden", "true");

        loader.innerHTML = `
            <span class="doc-card-spinner"></span>
            <span class="doc-card-loading-label">
                LOADING...
            </span>
        `;

        card.appendChild(loader);
    });

    // Reset loaders when returning to the index
    window.addEventListener("pageshow", () => {
        document.querySelectorAll(".doc-card.is-loading")
            .forEach((card) => {
                card.classList.remove("is-loading");
                card.removeAttribute("aria-busy");
                card.querySelector(".doc-card-loader")?.remove();
            });
    });
})();

/* ==========================================
   RETRO COMPUTING THEME
   ========================================== */

(function () {
    function initRetroTheme() {
        const root = document.documentElement;
        let midnightTimer;

        const random = (min, max) =>
            min + Math.random() * (max - min);

        const techSprites = [
            // Floppy disk
            `
                <path d="M1 1H12L15 4V15H1Z" fill="#292521"/>
                <path d="M2 2H12L14 4V14H2Z" fill="#365f91"/>
                <rect x="4" y="2" width="8" height="5" fill="#b9bdc2"/>
                <rect x="9" y="2" width="2" height="4" fill="#292521"/>
                <rect x="4" y="9" width="8" height="5" fill="#e1dfd5"/>
                <rect x="5" y="10" width="6" height="1" fill="#527b9a"/>
            `,
        
            // Lambda
            `
                <text
                    x="8"
                    y="13.5"
                    font-family="monospace"
                    font-size="16"
                    font-weight="bold"
                    text-anchor="middle"
                    fill="#a83232"
                >λ</text>
            `,

            // Microprocessor
            `
                <path d="M3 0H5V16H3ZM7 0H9V16H7ZM11 0H13V16H11Z"
                      fill="#b08a28"/>
                <path d="M0 3H16V5H0ZM0 7H16V9H0ZM0 11H16V13H0Z"
                      fill="#b08a28"/>
                <rect x="2" y="2" width="12" height="12" fill="#292521"/>
                <rect x="3" y="3" width="10" height="10" fill="#306b45"/>
                <rect x="5" y="5" width="6" height="6" fill="#9a9187"/>
            `,
        
            // Terminal
            `
                <rect x="0" y="2" width="16" height="12" fill="#292521"/>
                <rect x="1" y="3" width="14" height="10" fill="#28352e"/>
                <rect x="1" y="3" width="14" height="2" fill="#777d82"/>
                <path d="M3 6L5 8L3 10M7 10H11"
                      stroke="#80ae91" fill="none"/>
            `,
        
            // Server
            `
                <path d="M1 4H3V2H6V1H14V2H15V12H13V14H11V15H1Z"
                      fill="#292521"/>
            
                <path d="M3 4V3H6V2H13V3H11V4Z"
                      fill="#a8c6da"/>
            
                <path d="M12 4H14V11H13V13H12Z"
                      fill="#365f91"/>
            
                <rect x="2" y="5" width="9" height="9"
                      fill="#777d82"/>
            
                <path d="M3 6H10V9H3ZM3 10H10V13H3Z"
                      fill="#292521"/>
            
                <path d="M4 7H5V8H4ZM4 11H5V12H4Z"
                      fill="#80ae91"/>
            
                <path d="M7 7H9V8H7ZM7 11H9V12H7Z"
                      fill="#a8c6da"/>
            `,

            // Linux penguin
            `
                <path d="M5 1H11V3H13V7H15V14H1V7H3V3H5Z"
                      fill="#292521"/>
                <path d="M5 7H11V9H12V13H4V9H5Z" fill="#e1edf5"/>
                <path d="M5 4H7V6H5ZM9 4H11V6H9Z" fill="#fff"/>
                <rect x="6" y="6" width="4" height="2" fill="#b08a28"/>
                <path d="M1 13H6V16H0V14H1ZM10 13H15V14H16V16H10Z"
                      fill="#b08a28"/>
            `
        ];

        function randomTechSprite() {
            const sprite = techSprites[
                Math.floor(Math.random() * techSprites.length)
            ];
        
            const svg = `
                <svg xmlns="http://www.w3.org/2000/svg"
                     viewBox="0 0 16 16"
                     shape-rendering="crispEdges">
                    ${sprite}
                </svg>
            `;
        
            return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
        }

        function updateRetroTheme() {
            const now = new Date(2027, 0, 15);

            const isChristmas =
                now.getMonth() === 11 &&
                now.getDate() <= 26;

            const active = !isChristmas;

            root.classList.toggle("retro-season", active);

            const isArticle =
                window.location.pathname.startsWith("/articles/");

            const rainActive = active && !isArticle;

            const existing =
                document.getElementById("retro-rain");

            if (!rainActive) {
                existing?.remove();

            } else if (!existing) {
                const rain = document.createElement("div");

                rain.id = "retro-rain";
                rain.className = "retro-rain";
                rain.setAttribute("aria-hidden", "true");

                for (let i = 0; i < 36; i++) {
                    const flake = document.createElement("span");

                    const isBit = i % 3 === 0;

                    flake.className = isBit
                        ? "retro-flake retro-bit"
                        : "retro-flake retro-pixel";

                    if (isBit) {
                        flake.textContent =
                            Math.random() < 0.5 ? "0" : "1";
                    }

                    const size = isBit
                        ? random(8, 13)
                        : random(2, 5);

                    const duration = random(12, 28);

                    flake.style.setProperty(
                        "--flake-x", `${random(0, 100)}%`
                    );

                    flake.style.setProperty(
                        "--flake-size", `${Math.round(size)}px`
                    );

                    flake.style.setProperty(
                        "--flake-opacity", random(0.35, 0.65)
                    );

                    flake.style.setProperty(
                        "--flake-duration", `${duration}s`
                    );

                    flake.style.setProperty(
                        "--flake-delay", `${-random(0, duration)}s`
                    );

                    flake.style.setProperty(
                        "--flake-drift", `${random(-45, 45)}px`
                    );

                    rain.appendChild(flake);
                }

                // Generate rare falling tech objects
                for (let i = 0; i < 3; i++) {
                    const object = document.createElement("span");
                
                    object.className = "retro-flake retro-object";
                
                    const size = random(18, 26);
                    const duration = random(55, 85);
                
                    object.style.setProperty(
                        "--object-image", randomTechSprite()
                    );
                
                    object.style.setProperty(
                        "--flake-x", `${random(0, 100)}%`
                    );
                
                    object.style.setProperty(
                        "--flake-size", `${Math.round(size)}px`
                    );
                
                    object.style.setProperty(
                        "--flake-opacity", random(0.75, 0.95)
                    );
                
                    object.style.setProperty(
                        "--flake-duration", `${duration}s`
                    );
                
                    object.style.setProperty(
                        "--flake-delay", `${-random(0, duration)}s`
                    );
                
                    object.style.setProperty(
                        "--flake-drift", `${random(-60, 60)}px`
                    );
                
                    // Select another sprite after each animation cycle
                    object.addEventListener("animationiteration", () => {
                        object.style.setProperty(
                            "--object-image", randomTechSprite()
                        );
                
                        object.style.setProperty(
                            "--flake-x", `${random(0, 100)}%`
                        );
                    });
                
                    rain.appendChild(object);
                }

                // Generate flying rocket
                const rocket = document.createElement("span");
                
                rocket.className = "retro-rocket";
                
                function randomizeRocket() {
                    rocket.style.setProperty(
                        "--rocket-y", `${random(10, 90)}%`
                    );
                
                    rocket.style.setProperty(
                        "--rocket-duration", `${random(5, 8)}s`
                    );
                
                    rocket.style.setProperty(
                        "--rocket-delay", `${random(13, 25)}s`
                    );
                
                    rocket.style.setProperty(
                        "--rocket-drift-y", `${random(-40, 40)}px`
                    );
                
                    const rightToLeft = Math.random() < 0.5;
                
                    if (rightToLeft) {
                        rocket.style.setProperty("--rocket-from-x", "100vw");
                        rocket.style.setProperty("--rocket-to-x", "-160px");
                        rocket.style.setProperty("--rocket-scale-x", "-1");
                    } else {
                        rocket.style.setProperty("--rocket-from-x", "-160px");
                        rocket.style.setProperty("--rocket-to-x", "100vw");
                        rocket.style.setProperty("--rocket-scale-x", "1");
                    }
                }
                
                // Initialize the first flight
                randomizeRocket();
                
                // Randomize every subsequent flight
                rocket.addEventListener("animationend", () => {
                    rocket.style.animation = "none";
                
                    randomizeRocket();
                
                    // Force reflow to restart the animation
                    void rocket.offsetWidth;
                
                    rocket.style.animation = "";
                });
                
                rain.appendChild(rocket);

                document.body.appendChild(rain);
            }

            // Automatically update at midnight
            const midnight = new Date(now);
            midnight.setHours(24, 0, 0, 0);

            clearTimeout(midnightTimer);

            midnightTimer = setTimeout(
                updateRetroTheme,
                midnight - now
            );
        }

        updateRetroTheme();

        document.addEventListener("visibilitychange", () => {
            if (!document.hidden) updateRetroTheme();
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initRetroTheme,
            { once: true }
        );
    } else {
        initRetroTheme();
    }
})();


