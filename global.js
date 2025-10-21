// global.js
(() => {
    // ----- HEADER INIT (idempotent) -----
    function initCountdownHeader(scope = document) {
      const header = scope.querySelector(".cd-header");
      if (!header || header.dataset.cdInit === "1") return; // already bound
      header.dataset.cdInit = "1";
  
      const burger = header.querySelector("#cd-burger");
      const panel  = header.querySelector("#cd-mobile-menu");
      if (!burger || !panel) return;
  
      const closeMenu = () => {
        burger.setAttribute("aria-expanded", "false");
        panel.classList.remove("open");
        panel.hidden = true;
        document.body.style.overflow = "";
      };
      const openMenu = () => {
        burger.setAttribute("aria-expanded", "true");
        panel.hidden = false;
        panel.getBoundingClientRect(); // reflow for transition
        panel.classList.add("open");
        document.body.style.overflow = "hidden";
      };
  
      burger.addEventListener("click", () => {
        const expanded = burger.getAttribute("aria-expanded") === "true";
        expanded ? closeMenu() : openMenu();
      });
  
      // Close on ESC
      const onEsc = (e) => { if (e.key === "Escape") closeMenu(); };
      document.addEventListener("keydown", onEsc);
  
      // Close when tapping a link inside the panel
      panel.addEventListener("click", (e) => {
        if (e.target.closest("a")) closeMenu();
      });
  
      // Scroll shadow
      const onScroll = () => {
        if (window.scrollY > 4) header.classList.add("scrolled");
        else header.classList.remove("scrolled");
      };
      onScroll();
      window.addEventListener("scroll", onScroll);
    }
  
    // ----- FOOTER INIT (idempotent) -----
    function initCountdownFooter(scope = document) {
      const footer = scope.querySelector(".cd-footer");
      if (!footer || footer.dataset.cdInit === "1") return;
      footer.dataset.cdInit = "1";
      const y = footer.querySelector("#cd-year");
      if (y) y.textContent = new Date().getFullYear();
    }
  
    // ----- SINGLE INJECTOR -----
    async function injectComponent(targetSelector, url) {
      const el = document.querySelector(targetSelector);
      if (!el) return null;
      try {
        const res = await fetch(url, { cache: "no-cache" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        el.innerHTML = await res.text();
  
        // initialize only what got injected, inside this mount
        if (el.querySelector(".cd-header")) initCountdownHeader(el);
        if (el.querySelector(".cd-footer")) initCountdownFooter(el);
  
        return el;
      } catch (err) {
        console.error("Component load failed:", url, err);
        el.innerHTML = "";
        return null;
      }
    }
  
    // expose
    window.injectComponent = injectComponent;
  })();
  