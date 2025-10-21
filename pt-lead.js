

(() => {
    // ----- Config -----
    const STEPS = [
      {
        key: "goal", label: "What’s your primary goal?",
        options: [
          ["fat_loss", "Fat loss"],
          ["strength", "Muscle & strength"],
          ["conditioning", "Conditioning / endurance"],
          ["mobility", "Mobility / rehab"],
          ["boxing", "Boxing"],
          ["general", "General fitness"]
        ]
      },
      {
        key: "level", label: "What’s your current experience?",
        options: [
          ["beginner","Beginner"],
          ["intermediate","Intermediate"],
          ["advanced","Advanced"]
        ]
      },
      {
        key: "style", label: "What coaching vibe do you prefer?",
        options: [
          ["supportive","Supportive & patient"],
          ["technical","Technical & form-first"],
          ["intense","High-energy & intense"],
          ["rehab","Rehab-minded"]
        ]
      },
      {
        key: "session", label: "Session style?",
        options: [
          ["1to1","1:1"],
          ["small_group","Small group"],
          ["either","Either is fine"]
        ]
      },
      {
        key: "avail", label: "When are you mostly free?",
        options: [
          ["early","Early (6–9)"],
          ["midday","Midday (11–15)"],
          ["evening","Evening (17–20)"],
          ["weekend","Weekends"]
        ]
      },
      {
        key: "injury", label: "Any injuries or limitations?",
        options: [
          ["none","None"],
          ["back","Back"],
          ["knees","Knees"],
          ["shoulders","Shoulders"]
        ]
      },
      {
        key: "gender", label: "Coach gender preference?",
        options: [
          ["any","No preference"],
          ["female","Female"],
          ["male","Male"]
        ]
      },
      {
        key: "tools", label: "Preferred tools?",
        options: [
          ["barbell","Barbells"],
          ["kettlebell","Kettlebells / DBs"],
          ["cardio","Cardio (bike/row/ski)"],
          ["bodyweight","Bodyweight / Yoga"],
          ["pads","Boxing pads"]
        ]
      }
    ];
  
    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  
    // ----- Mount -----
    function mountModal() {
      const host = document.getElementById("pt-lead-modal");
      if (!host) return null;
  
      host.innerHTML = `
        <div class="cd-pt-modal" role="dialog" aria-modal="true" aria-labelledby="ptLeadTitle" hidden>
          <div class="cd-pt-wrap">
            <div class="cd-pt-panel">
              <div class="cd-pt-head">
                <div>
                  <h3 class="cd-pt-title" id="ptLeadTitle">Find your trainer</h3>
                  <div class="cd-pt-progress" aria-hidden="true"><span style="width:0%"></span></div>
                </div>
                <button class="cd-pt-close" id="cdPtClose" aria-label="Close">✕</button>
              </div>
              <div class="cd-pt-body" id="cdPtBody"></div>
            </div>
          </div>
        </div>
      `;
      return host.firstElementChild;
    }
  
    // ----- State -----
    const state = {
      open: false,
      step: 0,
      answers: {}
    };
  
    // ----- Open/Close -----
    function openModal(modal) {
      state.open = true;
      state.step = 0;
      state.answers = {};
      renderStep(modal);
      modal.classList.add("open");
      modal.removeAttribute("hidden");
      document.body.style.overflow = "hidden";
      // focus first interactive element soon
      setTimeout(() => {
        const first = modal.querySelector(".cd-pt-opt");
        first?.focus();
      }, 0);
    }
  
    function closeModal(modal) {
      state.open = false;
      modal.classList.remove("open");
      modal.setAttribute("hidden", "hidden");
      document.body.style.overflow = "";
    }
  
    // ----- Renderers -----
    function renderStep(modal) {
      const body = $("#cdPtBody", modal);
      const prog = $(".cd-pt-progress > span", modal);
      const step = STEPS[state.step];
  
      const progressPct = Math.round((state.step / STEPS.length) * 100);
      prog.style.width = `${progressPct}%`;
  
      body.innerHTML = `
        <div class="cd-pt-step">
          <div>
            <div class="cd-pt-q">${step.label}</div>
            <p class="cd-pt-sub">Pick one option.</p>
          </div>
          <div class="cd-pt-options" role="listbox" aria-label="${step.label}">
            ${step.options.map(([val, label]) => {
              const pressed = state.answers[step.key] === val ? 'aria-pressed="true"' : 'aria-pressed="false"';
              return `<button class="cd-pt-opt" data-val="${val}" ${pressed}>${label}</button>`;
            }).join("")}
          </div>
          <div class="cd-pt-nav">
            <button class="cd-pt-btn" id="ptBack" ${state.step===0 ? "disabled":""}>Back</button>
            <button class="cd-pt-btn" id="ptNext" ${state.answers[step.key] ? "" : "disabled"}>Next</button>
          </div>
        </div>
      `;
  
      // interactions
      $$(".cd-pt-opt", body).forEach(btn => {
        btn.addEventListener("click", () => {
          const val = btn.dataset.val;
          state.answers[step.key] = val;
          $$(".cd-pt-opt", body).forEach(b => b.setAttribute("aria-pressed","false"));
          btn.setAttribute("aria-pressed","true");
          $("#ptNext", body).disabled = false;
        });
      });
  
      $("#ptBack", body)?.addEventListener("click", () => {
        if (state.step > 0) {
          state.step--;
          renderStep(modal);
        }
      });
  
      $("#ptNext", body)?.addEventListener("click", () => {
        if (state.step < STEPS.length - 1) {
          state.step++;
          renderStep(modal);
        } else {
          renderLoading(modal);
          setTimeout(() => {
            const matches = scoreAndPick(window.CD_TRAINERS || [], state.answers);
            renderResults(modal, matches);
          }, 900);
        }
      });
    }
  
    function renderLoading(modal) {
      const body = $("#cdPtBody", modal);
      const prog = $(".cd-pt-progress > span", modal);
      prog.style.width = "100%";
      body.innerHTML = `
        <div class="cd-pt-loading">
          <div class="cd-spinner" aria-hidden="true"></div>
          <div class="cd-pt-q">Matching your coach…</div>
          <p class="cd-pt-sub">We’re checking availability, style, and goals.</p>
        </div>
      `;
    }
  
    function renderResults(modal, trainers) {
      const body = $("#cdPtBody", modal);
      const [t1, t2] = trainers;
  
      body.innerHTML = `
        <div class="cd-pt-results">
          <div class="cd-pt-step">
            <div class="cd-pt-q">Your top matches</div>
            <p class="cd-pt-sub">Based on your answers. You can change later if you like.</p>
          </div>
  
          <div class="cd-pt-grid">
            ${[t1,t2].map(t => t ? trainerCard(t) : "").join("")}
          </div>
  
          <div class="cd-pt-nav" style="padding-top:8px;">
            <button class="cd-pt-btn" id="ptStartOver">Start over</button>
            <button class="cd-pt-btn" id="ptClose">Close</button>
          </div>
        </div>
      `;
  
      $("#ptStartOver", body)?.addEventListener("click", () => {
        state.step = 0; state.answers = {}; renderStep(modal);
      });
      $("#ptClose", body)?.addEventListener("click", () => closeModal(modal));
    }
  
    function trainerCard(t) {
      const mail = `mailto:${encodeURIComponent(t.email)}?subject=${encodeURIComponent("PT Enquiry — " + t.name)}&body=${encodeURIComponent("Hi " + t.name + ",\n\nI was matched with you via the Countdown quiz and I'd love to book a first session.\n\nThanks!")}`;
      const wa   = `https://wa.me/${t.whatsapp.replace(/[^\d]/g,"")}?text=${encodeURIComponent("Hi " + t.name + ", I was matched with you via the Countdown quiz. Can we book a first session?")}`;
  
      const specs = (t.specialties||[]).slice(0,2).map(s => s.replace("_"," ")).join(" & ");
  
      return `
        <article class="cd-pt-card">
          <figure class="cd-trainer-photo">
            <img src="${t.photo}" alt="${t.name}" loading="lazy">
            <span class="cd-tag">${(t.specialties?.[0] || "Coach").replace("_"," ")}</span>
          </figure>
          <div class="cd-trainer-body">
            <h3 class="cd-trainer-name">${t.name}</h3>
            <p class="cd-trainer-role">${specs ? specs.charAt(0).toUpperCase()+specs.slice(1) : "Personal Trainer"}</p>
            <ul class="cd-skill-chips">
              ${(t.modalities||[]).slice(0,3).map(m => `<li class="cd-chip">${pretty(m)}</li>`).join("")}
            </ul>
            <div class="cd-trainer-meta">
              <div><span class="num">${t.rating.toFixed(1)}</span><span class="lab">rating</span></div>
              <div><span class="num">${t.accepting_new_clients ? "Open" : "Wait"}</span><span class="lab">status</span></div>
              <div><span class="num">${(t.availability||[]).length}</span><span class="lab">slots</span></div>
            </div>
  
            <div class="cd-pt-actions">
              <a class="cd-pt-a primary" href="${mail}">Email ${t.name.split(" ")[0]}</a>
              <a class="cd-pt-a" target="_blank" rel="noopener" href="${wa}">WhatsApp</a>
            </div>
          </div>
        </article>
      `;
    }
  
    const pretty = (s) => s.replace(/_/g," ").replace(/\b\w/g, m => m.toUpperCase());
  
    // ----- Scoring -----
    function scoreAndPick(trainers, a){
      // gender filter if specified
      let pool = trainers.filter(t => t && t.email && t.whatsapp);
      if (a.gender && a.gender !== "any") {
        pool = pool.filter(t => t.gender === a.gender);
      }
  
      const scored = pool.map(t => {
        let score = 0;
  
        // goal
        if (a.goal && t.specialties?.includes(a.goal)) score += 5;
  
        // level
        if (a.level && t.levels?.includes(a.level)) score += 3;
  
        // style
        if (a.style && t.style?.includes(a.style)) score += 2;
  
        // session type
        if (a.session === "either") score += 1;
        else if (t.session_types?.includes(a.session)) score += 1;
  
        // availability
        if (a.avail && t.availability?.includes(a.avail)) score += 2;
  
        // injury
        if (a.injury && a.injury !== "none") score += (t.rehab_ok ? 3 : -2);
  
        // tools
        if (a.tools && t.modalities?.includes(a.tools)) score += 1;
  
        // rating tiny bonus
        score += Math.max(0, (t.rating || 0) - 4.5);
  
        return { t, score };
      });
  
      scored.sort((a,b) => {
        if (b.score !== a.score) return b.score - a.score;
        if ((b.t.rating||0) !== (a.t.rating||0)) return (b.t.rating||0) - (a.t.rating||0);
        if (b.t.accepting_new_clients !== a.t.accepting_new_clients) return (b.t.accepting_new_clients?1:0) - (a.t.accepting_new_clients?1:0);
        return (a.t.id > b.t.id) ? 1 : -1;
      });
  
      const first = scored[0]?.t;
      let second = scored.slice(1).find(s => s.t.specialties?.[0] !== first?.specialties?.[0])?.t || scored[1]?.t;
  
      return [first, second].filter(Boolean);
    }
  
    // ----- Wire up -----
    window.addEventListener("DOMContentLoaded", () => {
      const modal = mountModal();
      if (!modal) return;
  
      // open/close
      document.body.addEventListener("click", (e) => {
        const openBtn = e.target.closest("#open-pt-lead");
        const closeBtn = e.target.closest("#cdPtClose");
        if (openBtn) { openModal(modal); }
        if (closeBtn) { closeModal(modal); }
      });
  
      // ESC close
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && state.open) closeModal(modal);
      });
    });
  })();
  