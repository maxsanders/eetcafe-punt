
// Eetcafé Punt – main.js (cleaned & de-duplicated)
// - Safe DOM init & helpers
// - Google Calendar reservation UI (availability + booking), with lunch/diner session filter
// - Single robust B&B slider (builds slides from bookingImages)
// - Menu rendering
// - Header shadow + smooth-scroll

(function(){
  // ---------- Helpers ----------
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const pad2 = (n) => String(n).padStart(2,"0");

  // Year in footer (if present)
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Header shadow on scroll ----------
  window.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    if (!header) return;
    if (window.scrollY > 20) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  });

  // ---------- Smooth-scroll for anchors ----------
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId.length <= 1) return;
      const section = document.querySelector(targetId);
      if (!section) return;
      e.preventDefault();
      section.scrollIntoView({ behavior: "smooth" });
    });
  });

  // ---------- Menu rendering ----------
  // Placeholder image path
  const P = 'assets/dishes/placeholder.svg';

  // Menu items (leave as-is; customize separately)
  const DISHES = [
    // LUNCH
    { id: 1,  title: "2 Kroketten met brood", desc: "Op wit of bruin brood", price: 9.95, cat: "lunch", img: P },
    { id: 2,  title: "Uitsmijter", desc: "Keuze uit ham/kaas/spek op wit of bruin brood", price: 9.95, cat: "lunch", img: P },
    { id: 3,  title: "Broodje gezond", desc: "Sla, ham, kaas, tomaat, komkommer en ei", price: 10.95, cat: "lunch", img: P },
    { id: 4,  title: "Broodje pittige kip", desc: "Pittige kippendijen met ui, paprika en champignons", price: 12.95, cat: "lunch", img: P },
    { id: 5,  title: "Broodje huisgemaakte bal", desc: "", price: 7.50, cat: "lunch", img: P },
    { id: 6,  title: "Proeverij'tje", desc: "Broodje kroket, broodje gebakken ei en broodje naar keuze", price: 15.95, cat: "lunch", img: P },
    { id: 7,  title: "Verse soep van de dag (lunch)", desc: "Met stokbrood en kruidenboter", price: 6.95, cat: "lunch", img: P },
    { id: 8,  title: "Broodje kipkerrie", desc: "Huisgemaakte kipkerrie met sla en komkommer", price: 12.95, cat: "lunch", img: P },
    { id: 9,  title: "Broodje eiersalade", desc: "Huisgemaakte eiersalade met spekjes en sla", price: 10.95, cat: "lunch", img: P },
    { id: 10, title: "Broodje carpaccio", desc: "Rundercarpaccio, Parmezaanse kaas, rucola, pijnboompitten, truffelmayo", price: 13.95, cat: "lunch", img: P },
    { id: 11, title: "Broodje kaas", desc: "Jonge of oude kaas", price: 3.95, cat: "lunch", img: P },
    { id: 12, title: "Broodje york ham", desc: "", price: 3.95, cat: "lunch", img: P },
    { id: 13, title: "Broodje tonijnsalade", desc: "Huisgemaakte tonijnsalade met sla", price: 12.95, cat: "lunch", img: P },
    { id: 14, title: "Griekse salade", desc: "Ui, tomaat, komkommer, feta en olijven", price: 12.50, cat: "lunch", img: P },

    // VOOR
    { id: 20, title: "Broodje smeersel", desc: "Kruidenboter en huisgemaakte aioli", price: 7.50, cat: "voor", img: P },
    { id: 21, title: "Beef tataki", desc: "Dungesneden biefstuk met sesamzaadjes en basilicumolie", price: 12.95, cat: "voor", img: P },
    { id: 22, title: "Kippenvleugels", desc: "6 pittige kippenvleugels met BBQ saus", price: 8.50, cat: "voor", img: P },
    { id: 23, title: "Bruschetta", desc: "4 stuks", price: 6.50, cat: "voor", img: P },
    { id: 24, title: "Inktvisringen", desc: "6 stuks", price: 8.95, cat: "voor", img: P },
    { id: 25, title: "Tempura garnalen", desc: "6 stuks met knoflooksaus", price: 9.95, cat: "voor", img: P },
    { id: 26, title: "Carpaccio", desc: "Parmezaanse kaas, rucola, pijnboompitten, truffelmayo", price: 12.95, cat: "voor", img: P },
    { id: 27, title: "Verse soep van de dag (voor)", desc: "", price: 6.95, cat: "voor", img: P },

    // HOOFD
    { id: 30, title: "Ossenhaaspuntjes", desc: "Uien, champignons, paprika en champignon- of pepersaus", price: 21.95, cat: "hoofd", img: P },
    { id: 31, title: "Varkenshaas", desc: "Op de grill gebakken", price: 19.95, cat: "hoofd", img: P },
    { id: 32, title: "Spareribs", desc: "Original, zoet, pittig of Jack Daniel's", price: 21.95, cat: "hoofd", img: P },
    { id: 33, title: "Kippendijen saté", desc: "Pindasaus, gebakken uitjes en kroepoek", price: 18.95, cat: "hoofd", img: P },
    { id: 34, title: "Fish & chips", desc: "Witvis met knoflooksaus of whiskeysaus", price: 19.95, cat: "hoofd", img: P },
    { id: 35, title: "Barry's burger", desc: "Mayo, ketchup, sla, tomaat, augurk, uitjes, kaas en bacon", price: 17.95, cat: "hoofd", img: P },
    { id: 36, title: "Kipburger", desc: "Chili mayo, sla, tomaat, augurk, uitjes en kaas", price: 18.95, cat: "hoofd", img: P },
    { id: 37, title: "Mix grill (voor 2)", desc: "Spareribs, varkenshaas en kippendijen saté", price: 55.00, cat: "hoofd", img: P },
    { id: 38, title: "Schnitzel", desc: "", price: 17.95, cat: "hoofd", img: P },
    { id: 39, title: "Schnitzel speciaal", desc: "Met spekjes, uien en champignons", price: 19.95, cat: "hoofd", img: P },
    { id: 40, title: "Biefstuk", desc: "", price: 22.50, cat: "hoofd", img: P },
    { id: 41, title: "Champignonsaus", desc: "Bijgerecht/saus", price: 1.50, cat: "hoofd", img: P },
    { id: 42, title: "Pepersaus", desc: "Bijgerecht/saus", price: 1.50, cat: "hoofd", img: P },

    // NAGERECHTEN
    { id: 50, title: "Kinderijs", desc: "Vanille-ijs met slagroom en M&M's", price: 4.95, cat: "na", img: P },
    { id: 51, title: "Dame blanche", desc: "Vanille-ijs met chocoladesaus en slagroom", price: 10.50, cat: "na", img: P },
    { id: 52, title: "Toetje van Punt", desc: "Kletskoppen, vanille-ijs, advocaat en slagroom", price: 9.95, cat: "na", img: P },
    { id: 53, title: "Lava cake", desc: "Moelleux au chocolat, vanille-ijs en slagroom", price: 11.95, cat: "na", img: P },

    // BORREL
    { id: 60, title: "Bitterballen (12)", desc: "", price: 6.95, cat: "borrel", img: P },
    { id: 61, title: "Bittergarnituur (12)", desc: "", price: 8.95, cat: "borrel", img: P },
    { id: 62, title: "Kaasstengels (9)", desc: "Pittig, jong, oud of mix", price: 9.95, cat: "borrel", img: P },
    { id: 63, title: "Hotwings (6)", desc: "", price: 8.50, cat: "borrel", img: P },

    // DRANK (Koffie speciaal)
    { id: 70, title: "Spaanse koffie", desc: "Koffie speciaal", price: 7.80, cat: "drank", img: P },
    { id: 71, title: "Ierse koffie", desc: "Koffie speciaal", price: 7.80, cat: "drank", img: P },
    { id: 72, title: "Nederlandse koffie", desc: "Koffie speciaal", price: 7.80, cat: "drank", img: P },
    { id: 73, title: "Veense koffie", desc: "Koffie speciaal", price: 7.80, cat: "drank", img: P },
  ];

  document.addEventListener('DOMContentLoaded', () => {
    const menuGrid = $("#menuGrid");
    const menuTabs = $$("#menuTabs .tab");
    if (menuGrid && Array.isArray(DISHES)) {
      const renderMenu = (category = "alles") => {
        const items = DISHES.filter(d => category === "alles" ? true : d.cat === category);
        menuGrid.innerHTML = items.map(dish => {
          const hasImage = dish.img && !dish.img.toLowerCase().includes('placeholder') && !dish.img.toLowerCase().endsWith('.svg');
          return `
            <article class="dish" data-cat="${dish.cat}">
              ${hasImage ? `<img src="${dish.img}" alt="${dish.title}">` : ``}
              <div class="info">
                <div class="title">${dish.title}</div>
                <p class="desc">${dish.desc || ""}</p>
              </div>
              <div class="price">€${Number(dish.price).toFixed(2).replace('.', ',')}</div>
            </article>
          `;
        }).join("");
        if (menuTabs.length) {
          menuTabs.forEach(tab => tab.classList.remove("is-active"));
          document.querySelector(`#menuTabs .tab[data-cat="${category}"]`)?.classList.add("is-active");
        }
      };
      menuTabs.forEach(tab => tab.addEventListener("click", () => renderMenu(tab.dataset.cat)));
      renderMenu("hoofd"); // default
    }
  });

  // ---------- Reservation UI (Calendar-backed) ----------
  // Session windows (HH:MM)
  const SESSIONS = {
    lunch: { start: "12:00", end: "16:15" },
    diner: { start: "16:30", end: "21:00" }
  };

  function timeInSession(timeHHMM, session){
    const s = SESSIONS[session];
    if (!s) return true;
    const toMin = (t) => {
      const [h,m] = t.split(":").map(Number);
      return h*60+m;
    };
    const v = toMin(timeHHMM);
    return v >= toMin(s.start) && v <= toMin(s.end);
  }

  // Load availability and fill <select id="resTime">
  async function loadAvailability(dateStr, resTimeEl, msgEl, session){
    if (!resTimeEl) return;
    resTimeEl.innerHTML = `<option>laden…</option>`;
    try {
      const r = await fetch(`/api/availability?date=${encodeURIComponent(dateStr)}`);
      const data = await r.json();
      if (!data.ok) throw new Error(data.error || "onbekende fout");

      const opts = [];
      for (const h of data.availability || []) {
        for (const s of h.slots || []) {
          // s.time is ISO-like "YYYY-MM-DDTHH:mm"
          const label = s.time.slice(11, 16); // "HH:mm"
          if (s.remaining > 0 && timeInSession(label, session)) {
            opts.push(`<option value="${label}">${label} (plek: ${s.remaining})</option>`);
          }
        }
      }
      resTimeEl.innerHTML = opts.length ? opts.join("") : `<option disabled>Geen plek</option>`;
      if (msgEl) msgEl.textContent = opts.length ? "Kies een tijd." : "Vandaag is vol voor deze sessie.";
    } catch (err) {
      resTimeEl.innerHTML = `<option disabled>Fout bij laden</option>`;
      if (msgEl) msgEl.textContent = "Fout bij laden van beschikbaarheid.";
    }
  }

  async function submitReservation(formEl, msgEl){
    const date = $("#resDate")?.value;
    const time = $("#resTime")?.value;
    const pax  = Number($("#resPax")?.value || 0);
    const name = $("#resName")?.value?.trim();
    const phone = $("#resPhone")?.value?.trim() || "";
    const notes = $("#resNotes")?.value?.trim() || "";
    if (!date || !time || !pax || !name) {
      if (msgEl) msgEl.textContent = "Vul alle verplichte velden in.";
      return;
    }
    if (msgEl) msgEl.textContent = "Bezig met boeken…";
    try {
      const r = await fetch("/api/reserve", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ date, time, pax, name, phone, notes })
      });
      const data = await r.json();
      if (!data.ok) {
        if (r.status === 409 && data.suggestions?.length) {
          const s = data.suggestions.map(x => `${x.date} ${x.time}`).join(" of ");
          msgEl.textContent = `Vol in dit uur. Probeer ${s}.`;
        } else {
          msgEl.textContent = `Fout: ${data.error}`;
        }
        return;
      }
      msgEl.textContent = "✅ Reservering bevestigd!";
      formEl.reset();
      $("#resDate").value = date; // keep selected date
      const session = $("#tabDiner")?.classList.contains("is-active") ? "diner" : "lunch";
      loadAvailability(date, $("#resTime"), msgEl, session);
    } catch {
      if (msgEl) msgEl.textContent = "Er ging iets mis bij het boeken.";
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const form = $("#resForm");
    const resDate = $("#resDate");
    const resTime = $("#resTime");
    const resMsg  = $("#resMsg");
    const tabLunch = $("#tabLunch");
    const tabDiner = $("#tabDiner");

    if (form && resDate && resTime && resMsg) {
      // default date = today if empty
      const today = new Date().toISOString().slice(0, 10);
      if (!resDate.value) resDate.value = today;

      const getSession = () => (tabDiner && tabDiner.classList.contains("is-active")) ? "diner" : "lunch";

      // initial load for current session
      loadAvailability(resDate.value, resTime, resMsg, getSession());

      // date change
      resDate.addEventListener("change", (e) => {
        loadAvailability(e.target.value, resTime, resMsg, getSession());
      });

      // tabs click
      if (tabLunch) {
        tabLunch.addEventListener("click", () => {
          tabLunch.classList.add("is-active");
          tabDiner?.classList.remove("is-active");
          loadAvailability(resDate.value, resTime, resMsg, "lunch");
        });
      }
      if (tabDiner) {
        tabDiner.addEventListener("click", () => {
          tabDiner.classList.add("is-active");
          tabLunch?.classList.remove("is-active");
          loadAvailability(resDate.value, resTime, resMsg, "diner");
        });
      }

      // submit
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        await submitReservation(form, resMsg);
      });
    }
  });

  // ---------- B&B Slider (single, robust) ----------
  const bookingImages = [
    "assets/booking/1.jpeg",
    "assets/booking/2.jpeg",
    "assets/booking/3.jpeg",
    "assets/booking/4.jpeg",
    "assets/booking/5.jpeg",
    "assets/booking/6.jpeg",
    "assets/booking/7.jpeg",
    "assets/booking/8.jpeg",
    "assets/booking/9.jpeg",
    "assets/booking/10.jpeg",
    "assets/booking/11.jpeg",
    "assets/booking/12.jpeg",
  ];

  function initBnbSlider(){
    const slider = document.querySelector(".bnb-slider");
    if (!slider) return;

    const track = slider.querySelector(".bnb-slides");
    const btnPrev = slider.querySelector(".bnb-slide-btn.prev");
    const btnNext = slider.querySelector(".bnb-slide-btn.next");
    const dotsWrap = slider.querySelector(".bnb-dots");

    if (!track || !dotsWrap) return;

    // Build slides from array
    track.innerHTML = "";
    bookingImages.forEach(src => {
      const slide = document.createElement("div");
      slide.className = "bnb-slide";
      slide.innerHTML = `<img data-src="${src}" alt="B&B foto" loading="lazy">`;
      track.appendChild(slide);
    });

    const slides = $$(".bnb-slide", slider);
    if (!slides.length) return;

    // Dots
    dotsWrap.innerHTML = "";
    slides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.setAttribute("aria-label", "Ga naar slide " + (i + 1));
      dot.addEventListener("click", () => goTo(i));
      dotsWrap.appendChild(dot);
    });

    let index = 0;
    let autoTimer = null;
    const AUTOPLAY_MS = 4000;

    function lazyLoad(i){
      if (i < 0 || i >= slides.length) return;
      const img = slides[i].querySelector("img");
      if (img && img.dataset.src && !slides[i].classList.contains("is-loaded")) {
        img.src = img.dataset.src;
        img.addEventListener("load", () => slides[i].classList.add("is-loaded"), { once: true });
      }
    }

    function updateUI(){
      track.style.transform = `translateX(-${index * 100}%)`;
      $$(".bnb-dots button", slider).forEach((b, i) => b.classList.toggle("is-active", i === index));
      lazyLoad(index);
      lazyLoad(index + 1);
      lazyLoad(index - 1);
    }

    function goTo(i){
      index = (i + slides.length) % slides.length;
      updateUI();
      restartAutoplay();
    }
    function next(){ goTo(index + 1); }
    function prev(){ goTo(index - 1); }

    btnNext?.addEventListener("click", next);
    btnPrev?.addEventListener("click", prev);

    function startAutoplay(){ stopAutoplay(); autoTimer = setInterval(next, AUTOPLAY_MS); }
    function stopAutoplay(){ if (autoTimer) clearInterval(autoTimer); autoTimer = null; }
    function restartAutoplay(){ startAutoplay(); }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopAutoplay(); else startAutoplay();
    });

    // Swipe (mobile)
    let startX = 0, dx = 0, dragging = false;
    track.addEventListener("touchstart", (e) => { dragging = true; startX = e.touches[0].clientX; dx = 0; stopAutoplay(); }, { passive: true });
    track.addEventListener("touchmove",  (e) => { if (!dragging) return; dx = e.touches[0].clientX - startX; }, { passive: true });
    track.addEventListener("touchend",   ()  => { if (!dragging) return; dragging = false; if (dx > 50) prev(); else if (dx < -50) next(); startAutoplay(); });

    // Keyboard
    slider.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") prev(); if (e.key === "ArrowRight") next(); });
    slider.setAttribute("tabindex", "0");

    // Init
    lazyLoad(0);
    lazyLoad(1);
    updateUI();
    startAutoplay();
  }

  document.addEventListener("DOMContentLoaded", initBnbSlider);
  // ========== GALLERY LIGHTBOX ==========
(() => {
  const lb = document.getElementById("lightbox");
  if (!lb) return;
  const img = document.getElementById("lbImg");
  const closeBtn = document.getElementById("lbClose");
  const gallery = document.getElementById("gallery");
  const open = (src, alt) => {
    img.src = src; img.alt = alt || "";
    lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };
  const close = () => {
    lb.setAttribute("aria-hidden", "true");
    img.src = ""; img.alt = "";
    document.body.style.overflow = "";
  };
  gallery?.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    e.preventDefault();
    open(a.href, a.querySelector("img")?.alt);
  });
  closeBtn?.addEventListener("click", close);
  lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
})();

// ========== REVIEWS SLIDER ==========
(() => {
  const track = document.getElementById("reviewsTrack");
  if (!track) return;
  const items = [...track.querySelectorAll(".review")];
  let idx = 0;
  const show = (i) => {
    idx = (i + items.length) % items.length;
    items.forEach((el, j) => el.style.display = j === idx ? "block" : "none");
  };
  document.getElementById("revPrev")?.addEventListener("click", () => show(idx - 1));
  document.getElementById("revNext")?.addEventListener("click", () => show(idx + 1));
  show(0);
  // Auto-advance
  setInterval(() => show(idx + 1), 5000);
})();

// ========== NIEUWSBRIEF (dummy) ==========
(() => {
  const form = document.getElementById("nlForm");
  if (!form) return;
  const email = document.getElementById("nlEmail");
  const trap = document.getElementById("nlTrap");
  const msg = document.getElementById("nlMsg");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (trap.value) return; // bot
    if (!email.checkValidity()) { email.reportValidity(); return; }
    // TODO: vervang door echte POST naar je e-mailprovider / backend
    msg.textContent = "Bedankt! Je staat op de lijst ✅";
  });
  })();

})();
