// Inject the shared header (note the path from /membership/)
window.addEventListener("DOMContentLoaded", () => {
    if (window.injectComponent) {
      injectComponent("#site-header", "/components/header.html");
    } else {
      console.error("injectComponent not found. Ensure ../global.js is loaded.");
    }
  });
  


  // Header injection already present. Add FAQ accordion behavior.
window.addEventListener("DOMContentLoaded", () => {
    const items = document.querySelectorAll(".cd-faq-item");
  
    items.forEach((item) => {
      const btn = item.querySelector(".cd-faq-q");
      const panel = item.querySelector(".cd-faq-a");
  
      const close = () => {
        item.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
        panel.style.maxHeight = null;
        panel.hidden = true;
      };
  
      const open = () => {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
        panel.hidden = false;
        panel.style.maxHeight = panel.scrollHeight + "px";
      };
  
      // Toggle on click
      btn.addEventListener("click", () => {
        const expanded = btn.getAttribute("aria-expanded") === "true";
        expanded ? close() : open();
      });
  
      // Recalculate height on resize (if open)
      window.addEventListener("resize", () => {
        if (item.classList.contains("open")) {
          panel.style.maxHeight = panel.scrollHeight + "px";
        }
      });
    });
  });
  