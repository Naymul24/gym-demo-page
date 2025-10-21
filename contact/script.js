// Inject shared header (path from /contact/)
window.addEventListener("DOMContentLoaded", () => {
    if (window.injectComponent) {
      injectComponent("#site-header", "../components/header.html");
    } else {
      console.error("injectComponent not found. Ensure ../global.js is loaded.");
    }
  });

  



  window.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("contact-form");
    if (!form) return;
  
    const count   = document.getElementById("cd-count");
    const msg     = document.getElementById("message");
    const success = document.getElementById("form-success");
    const error   = document.getElementById("form-error");
  
    // live character counter
    const updateCount = () => { if (count && msg) count.textContent = String(msg.value.length); };
    msg?.addEventListener("input", updateCount);
    updateCount();
  
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (success) success.hidden = true;
      if (error)   error.hidden   = true;
  
      // honeypot
      const hp = document.getElementById("company");
      if (hp && hp.value.trim() !== "") {
        if (error) { error.hidden = false; error.textContent = "Spam detected."; }
        return;
      }
  
      // client-side validation
      let ok = true;
      const required = ["name","email","topic","message"];
      for (const id of required) {
        const el = document.getElementById(id);
        const valid = !!el && el.checkValidity();
        el?.setAttribute("aria-invalid", valid ? "false" : "true");
        if (!valid) ok = false;
      }
      const email = document.getElementById("email");
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value)) {
        email.setAttribute("aria-invalid","true"); ok = false;
      }
      const phone = document.getElementById("phone");
      if (phone && phone.value && !/^[0-9+()\-.\s]{7,}$/.test(phone.value)) {
        phone.setAttribute("aria-invalid","true"); ok = false;
      } else { phone?.setAttribute("aria-invalid","false"); }
  
      if (!ok) {
        if (error) { error.hidden = false; error.textContent = "Please fix the highlighted fields and try again."; }
        return;
      }
  
      const btn = form.querySelector('button[type="submit"]');
  
      try {
        // lock UI while sending
        btn?.setAttribute("disabled", "true");
        btn?.classList.add("is-loading");
  
        const res = await fetch(form.getAttribute("action") || "send.php", {
          method: "POST",
          headers: {
            "Accept": "application/json",
            "Content-Type": "application/x-www-form-urlencoded"
          },
          body: new URLSearchParams(new FormData(form))
        });
        const data = await res.json();
  
        if (data.ok) {
          if (success) {
            success.hidden = false;
            success.scrollIntoView({ behavior: "smooth", block: "center" });
            setTimeout(() => { success.hidden = true; }, 6000); // auto-hide (optional)
          }
          form.reset();
          updateCount();
          ["name","email","phone","topic","message"].forEach(id => {
            const el = document.getElementById(id);
            el?.setAttribute("aria-invalid","false");
          });
        } else {
          if (error) {
            error.hidden = false;
            error.textContent = data.message || "Something went wrong. Please try again.";
            error.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        }
      } catch (err) {
        if (error) {
          error.hidden = false;
          error.textContent = "Network error. Please try again.";
          error.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      } finally {
        btn?.removeAttribute("disabled");
        btn?.classList.remove("is-loading");
      }
    });
  });
  
  


  // Highlight today's row in opening hours (0=Sun .. 6=Sat)
window.addEventListener("DOMContentLoaded", () => {
    const today = new Date().getDay();
    const todayRow = document.querySelector(`.cd-hours-list li[data-day="${today}"]`);
    if (todayRow) todayRow.classList.add("today");
  });
  