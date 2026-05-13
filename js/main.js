// main.js – Eetcafé Punt
// - Menu kaart
// - Hero / header scroll
// - Reviews slider
// - Gallery lightbox
// - B&B slider
// - Reserveringen met Google Calendar koppeling
console.log("[punt] main.js gestart");

const API_BASE = window.RES_API_BASE || "http://localhost:3000";
const MAX_PER_HOUR = 25; // moet overeenkomen met server

// Datums waarop er NIET gereserveerd kan worden (eten)
const BLOCKED_DATES = [
  "2025-12-19",
  "2025-12-20",
  "2025-12-25",
  "2025-12-26",
  "2025-12-31",
  "2026-01-01"
];

(function () {
  console.log("[punt] main.js geladen");

  // ====== Kleine helpers ======
  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function isPastDate(dateStr) {
    if (!dateStr) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const d = new Date(dateStr + "T00:00:00");
    return d < today;
  }

  function isWednesday(dateStr) {
    if (!dateStr) return false;
    const d = new Date(dateStr + "T00:00:00");
    // 0 = zo, 1 = ma, 2 = di, 3 = wo
    return d.getDay() === 3;
  }

  function isBlockedDate(dateStr) {
    if (!dateStr) return false;
    return BLOCKED_DATES.includes(dateStr);
  }

  function dateValue() {
    const d = document.getElementById("date");
    return d && d.value ? d.value : new Date().toISOString().slice(0, 10);
  }

  function makeSlots(start, end) {
    const [sh, sm] = start.split(":").map(Number);
    const [eh, em] = end.split(":").map(Number);
    const startMin = sh * 60 + sm;
    const endMin = eh * 60 + em;
    const out = [];
    for (let m = startMin; m <= endMin; m += 15) {
      const h = pad2(Math.floor(m / 60));
      const mm = pad2(m % 60);
      out.push(`${h}:${mm}`);
    }
    return out;
  }

  // ====== Menu kaart ======
  const P = "assets/dishes/placeholder.svg";

  const DISHES = [
    // LUNCH
    { id: 1, title: "2 Kroketten met brood", desc: "Op wit of bruin brood", price: 9.95, cat: "lunch", img: P },
    { id: 2, title: "Uitsmijter", desc: "Keuze uit ham/kaas/spek op wit of bruin brood", price: 9.95, cat: "lunch", img: P },
    { id: 3, title: "Broodje gezond", desc: "Sla, ham, kaas, tomaat, komkommer en ei", price: 10.95, cat: "lunch", img: P },
    { id: 4, title: "Broodje pittige kip", desc: "Pittige kippenreepjes met ui, paprika en champignons", price: 12.95, cat: "lunch", img: P },
    { id: 5, title: "Broodje huisgemaakte bal", desc: "", price: 7.5, cat: "lunch", img: P },
    { id: 6, title: "Proeverij'tje", desc: "Broodje kroket, broodje gebakken ei en broodje naar keuze", price: 15.95, cat: "lunch", img: P },
    { id: 7, title: "Verse soep van de dag (lunch)", desc: "Met stokbrood en kruidenboter", price: 6.95, cat: "lunch", img: P },
    { id: 8, title: "Broodje kipkerrie", desc: "Huisgemaakte kipkerrie met sla en komkommer", price: 12.95, cat: "lunch", img: P },
    { id: 9, title: "Broodje eiersalade", desc: "Huisgemaakte eiersalade met spekjes en sla", price: 10.95, cat: "lunch", img: P },
    { id: 10, title: "Broodje carpaccio", desc: "Rundercarpaccio, Parmezaanse kaas, rucola, pijnboompitten, truffelmayo", price: 13.95, cat: "lunch", img: P },
    { id: 11, title: "Broodje kaas", desc: "Jonge of oude kaas", price: 3.95, cat: "lunch", img: P },
    { id: 12, title: "Broodje york ham", desc: "", price: 3.95, cat: "lunch", img: P },
    { id: 13, title: "Broodje tonijnsalade", desc: "Huisgemaakte tonijnsalade met sla", price: 12.95, cat: "lunch", img: P },
    { id: 14, title: "Griekse salade", desc: "Ui, tomaat, komkommer, feta en olijven", price: 12.5, cat: "lunch", img: P },

    // VOOR
    { id: 20, title: "Broodje smeersel", desc: "Kruidenboter en huisgemaakte aioli", price: 7.5, cat: "voor", img: P },
    { id: 21, title: "Beef tataki", desc: "Dungesneden biefstuk met sesamzaadjes en basilicumolie", price: 12.95, cat: "voor", img: P },
    { id: 22, title: "Kippenvleugels", desc: "6 pittige kippenvleugels met BBQ saus", price: 8.5, cat: "voor", img: P },
    { id: 23, title: "Bruschetta", desc: "4 stuks", price: 6.5, cat: "voor", img: P },
    { id: 24, title: "Inktvisringen", desc: "6 stuks", price: 8.95, cat: "voor", img: P },
    { id: 25, title: "Tempura garnalen", desc: "6 stuks met knoflooksaus", price: 9.95, cat: "voor", img: P },
    { id: 26, title: "Carpaccio", desc: "Parmezaanse kaas, rucola, pijnboompitten, truffelmayo", price: 12.95, cat: "voor", img: P },
    { id: 27, title: "Verse soep van de dag", desc: "", price: 6.95, cat: "voor", img: P },

    // HOOFD
    { id: 30, title: "Ossenhaaspuntjes", desc: "Uien, champignons, paprika en champignon- of pepersaus", price: 21.95, cat: "hoofd", img: P },
    { id: 31, title: "Varkenshaas", desc: "Op de grill gebakken", price: 19.95, cat: "hoofd", img: P },
    { id: 32, title: "Spareribs", desc: "Original, zoet, pittig of Jack Daniel's", price: 21.95, cat: "hoofd", img: P },
    { id: 33, title: "Kippendijen saté", desc: "Pindasaus, gebakken uitjes en kroepoek", price: 18.95, cat: "hoofd", img: P },
    { id: 34, title: "Fish & chips", desc: "Witvis met knoflooksaus of whiskeysaus", price: 19.95, cat: "hoofd", img: P },
    { id: 35, title: "Barry's burger", desc: "Mayo, ketchup, sla, tomaat, augurk, uitjes, kaas en bacon", price: 17.95, cat: "hoofd", img: P },
    { id: 36, title: "Kipburger", desc: "Chili mayo, sla, tomaat, augurk, uitjes en kaas", price: 18.95, cat: "hoofd", img: P },
    { id: 37, title: "Mix grill (voor 2)", desc: "Spareribs, varkenshaas en kippendijen saté", price: 55.0, cat: "hoofd", img: P },
    { id: 38, title: "Schnitzel", desc: "", price: 17.95, cat: "hoofd", img: P },
    { id: 39, title: "Schnitzel speciaal", desc: "Met spekjes, uien en champignons", price: 19.95, cat: "hoofd", img: P },
    { id: 40, title: "Biefstuk", desc: "", price: 22.5, cat: "hoofd", img: P },
    { id: 41, title: "Champignonsaus", desc: "Bijgerecht/saus", price: 1.5, cat: "hoofd", img: P },
    { id: 42, title: "Pepersaus", desc: "Bijgerecht/saus", price: 1.5, cat: "hoofd", img: P },

    // NA
    { id: 50, title: "Kinderijs", desc: "Vanille-ijs met slagroom en M&M's", price: 4.95, cat: "na", img: P },
    { id: 51, title: "Dame blanche", desc: "Vanille-ijs met chocoladesaus en slagroom", price: 10.5, cat: "na", img: P },
    { id: 52, title: "Toetje van Punt", desc: "Kletskoppen, vanille-ijs, advocaat en slagroom", price: 9.95, cat: "na", img: P },
    { id: 53, title: "Lava cake", desc: "Moelleux au chocolat, vanille-ijs en slagroom", price: 11.95, cat: "na", img: P },

    // BORREL
    { id: 60, title: "Bitterballen (12)", desc: "", price: 6.95, cat: "borrel", img: P },
    { id: 61, title: "Bittergarnituur (12)", desc: "", price: 8.95, cat: "borrel", img: P },
    { id: 62, title: "Kaasstengels (9)", desc: "Pittig, jong, oud of mix", price: 9.95, cat: "borrel", img: P },
    { id: 63, title: "Hotwings (6)", desc: "", price: 8.5, cat: "borrel", img: P }
  ];

  document.addEventListener("DOMContentLoaded", function () {
    const menuGrid = document.getElementById("menuGrid");
    const menuTabs = document.querySelectorAll("#menuTabs .tab");

    if (!menuGrid) return;

    function renderMenu(category) {
      const cat = category || "alles";
      const items = DISHES.filter(function (d) {
        return cat === "alles" ? true : d.cat === cat;
      });

      menuGrid.innerHTML = items
        .map(function (dish) {
          const hasImage =
            dish.img &&
            dish.img.toLowerCase().indexOf("placeholder") === -1 &&
            !dish.img.toLowerCase().endsWith(".svg");

          return (
            '<article class="menu-card">' +
            '<div class="menu-card__media">' +
            (hasImage
              ? '<img src="' +
                dish.img +
                '" alt="' +
                dish.title +
                '">'
              : '<div class="menu-card__placeholder">Foto volgt</div>') +
            "</div>" +
            '<div class="menu-card__body">' +
            "<h3>" +
            dish.title +
            "</h3>" +
            (dish.desc ? "<p>" + dish.desc + "</p>" : "") +
            '<div class="menu-card__meta">' +
            '<span class="price">€ ' +
            dish.price.toFixed(2).replace(".", ",") +
            "</span>" +
            "</div>" +
            "</div>" +
            "</article>"
          );
        })
        .join("");
    }

    // Init met hoofdgerechten
    renderMenu("hoofd");

    menuTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        menuTabs.forEach(function (t) {
          t.classList.remove("is-active");
        });
        tab.classList.add("is-active");
        const cat = tab.dataset.cat || "alles";
        renderMenu(cat);
      });
    });
  });

  // ====== Header scroll & smooth scroll ======
  document.addEventListener("DOMContentLoaded", function () {
    const header = document.querySelector(".header");
    const hero = document.querySelector("#hero");

    function onScroll() {
      if (!header || !hero) return;
      const heroBottom = hero.getBoundingClientRect().bottom;
      if (heroBottom <= 0) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    }

    window.addEventListener("scroll", onScroll);
    onScroll();

    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function (e) {
        const targetId = link.getAttribute("href");
        if (targetId && targetId.length > 1) {
          e.preventDefault();
          const section = document.querySelector(targetId);
          if (section) {
            section.scrollIntoView({ behavior: "smooth" });
          }
        }
      });
    });
  });

  // ====== Reviews slider (fallback als er statische reviews in HTML zouden staan) ======
  document.addEventListener("DOMContentLoaded", function () {
    const track = document.getElementById("reviewsTrack");
    const prev = document.getElementById("revPrev");
    const next = document.getElementById("revNext");
    if (!track || !prev || !next) return;

    const items = Array.from(track.querySelectorAll(".review"));
    let index = 0;

    function update() {
      items.forEach(function (el, i) {
        el.style.transform = "translateX(" + (i - index) * 100 + "%)";
      });
    }

    prev.addEventListener("click", function () {
      index = (index - 1 + items.length) % items.length;
      update();
    });
    next.addEventListener("click", function () {
      index = (index + 1) % items.length;
      update();
    });

    update();
  });

  // ====== Gallery lightbox ======
  document.addEventListener("DOMContentLoaded", function () {
    const gallery = document.getElementById("gallery");
    const lightbox = document.getElementById("lightbox");
    const lbImg = document.getElementById("lbImg");
    const lbClose = document.getElementById("lbClose");

    if (!gallery || !lightbox || !lbImg || !lbClose) return;

    gallery.addEventListener("click", function (e) {
      const link = e.target.closest("a");
      if (!link) return;
      e.preventDefault();
      const href = link.getAttribute("href");
      if (!href) return;
      lbImg.src = href;
      lightbox.setAttribute("aria-hidden", "false");
      lightbox.classList.add("is-open");
    });

    function closeLb() {
      lightbox.setAttribute("aria-hidden", "true");
      lightbox.classList.remove("is-open");
      lbImg.src = "";
    }

    lbClose.addEventListener("click", closeLb);
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLb();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeLb();
    });
  });

  // ====== Events (Agenda) ======
  const EVENTS = [
    { date: "2025-11-01", title: "The Clarks" },
    { date: "2025-11-13", title: "Whisky Proeverij! Aanmelden bij de bar" },
    { date: "2025-12-13", title: "Biljart gesloten" },
    { date: "2025-12-19", title: "Gesloten" },
    { date: "2025-12-20", title: "Top 1000 met Dj Harry & Three times" },
    { date: "2025-12-25", title: "Eerste kerstdag gesloten" },
    { date: "2025-12-26", title: "Tweede kerstdag open" },
    { date: "2025-12-31", title: "Open tot 18:00" },
    { date: "2026-01-01", title: "Gesloten" }
  ];

  document.addEventListener("DOMContentLoaded", function () {
    const listEl = document.getElementById("eventsList");
    if (!listEl) return;

    const events = EVENTS.slice().sort(function (a, b) {
      return a.date.localeCompare(b.date);
    });

    listEl.innerHTML = events
      .map(function (ev) {
        const parts = ev.date.split("-");
        const y = parts[0];
        const m = parts[1];
        const d = parts[2];
        const prettyDate = d + "-" + m + "-" + y;
        return (
          '<article class="event-item">' +
          '<div class="date">' +
          prettyDate +
          "</div>" +
          '<div class="title">' +
          ev.title +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    if (events.length > 10) {
      listEl.style.gridTemplateColumns = "repeat(3, minmax(0, 1fr))";
    } else if (events.length > 5) {
      listEl.style.gridTemplateColumns = "repeat(2, minmax(0, 1fr))";
    } else {
      listEl.style.gridTemplateColumns = "1fr";
    }
  });

  // ====== B&B Slider ======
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
    "assets/booking/12.jpeg"
  ];

  document.addEventListener("DOMContentLoaded", function () {
    const slider = document.querySelector(".bnb-slider");
    if (!slider) return;

    const track = slider.querySelector(".bnb-slides");
    const btnPrev = slider.querySelector(".bnb-slide-btn.prev");
    const btnNext = slider.querySelector(".bnb-slide-btn.next");
    const dotsWrap = slider.querySelector(".bnb-dots");

    track.innerHTML = "";
    bookingImages.forEach(function (src) {
      const slide = document.createElement("div");
      slide.className = "bnb-slide";
      slide.innerHTML = '<img data-src="' + src + '" alt="B&B foto" loading="lazy">';
      track.appendChild(slide);
    });

    const slides = Array.from(slider.querySelectorAll(".bnb-slide"));
    let index = 0;
    let autoTimer = null;
    const AUTOPLAY_MS = 4000;

    dotsWrap.innerHTML = "";
    slides.forEach(function (_, i) {
      const dot = document.createElement("button");
      dot.setAttribute("aria-label", "Ga naar slide " + (i + 1));
      dot.addEventListener("click", function () {
        goTo(i);
      });
      dotsWrap.appendChild(dot);
    });

    function lazyLoad(i) {
      if (i < 0 || i >= slides.length) return;
      const img = slides[i].querySelector("img");
      if (
        img &&
        img.dataset.src &&
        !slides[i].classList.contains("is-loaded")
      ) {
        img.src = img.dataset.src;
        img.addEventListener(
          "load",
          function () {
            slides[i].classList.add("is-loaded");
          },
          { once: true }
        );
      }
    }

    function updateUI() {
      track.style.transform = "translateX(-" + index * 100 + "%)";
      const dots = dotsWrap.querySelectorAll("button");
      dots.forEach(function (b, i) {
        b.classList.toggle("is-active", i === index);
      });
      lazyLoad(index);
      lazyLoad(index + 1);
      lazyLoad(index - 1);
    }

    function goTo(i) {
      index = (i + slides.length) % slides.length;
      updateUI();
      restartAutoplay();
    }

    function next() {
      goTo(index + 1);
    }

    function prev() {
      goTo(index - 1);
    }

    if (btnNext) btnNext.addEventListener("click", next);
    if (btnPrev) btnPrev.addEventListener("click", prev);

    function startAutoplay() {
      stopAutoplay();
      autoTimer = setInterval(next, AUTOPLAY_MS);
    }

    function stopAutoplay() {
      if (autoTimer) clearInterval(autoTimer);
      autoTimer = null;
    }

    function restartAutoplay() {
      startAutoplay();
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopAutoplay();
      else startAutoplay();
    });

    let startX = 0,
      dx = 0,
      dragging = false;

    track.addEventListener(
      "touchstart",
      function (e) {
        dragging = true;
        startX = e.touches[0].clientX;
        dx = 0;
        stopAutoplay();
      },
      { passive: true }
    );
    track.addEventListener(
      "touchmove",
      function (e) {
        if (!dragging) return;
        dx = e.touches[0].clientX - startX;
      },
      { passive: true }
    );
    track.addEventListener("touchend", function () {
      if (!dragging) return;
      dragging = false;
      if (dx > 50) prev();
      else if (dx < -50) next();
      startAutoplay();
    });

    slider.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    });
    slider.setAttribute("tabindex", "0");

    lazyLoad(0);
    lazyLoad(1);
    updateUI();
    startAutoplay();
  });

  // ====== Reserveringen ======

  let availabilityCache = {};

  async function fetchAvailability(dateStr) {
    if (availabilityCache[dateStr]) {
      return availabilityCache[dateStr];
    }
    try {
      const res = await fetch(API_BASE + "/api/availability?date=" + dateStr);
      if (!res.ok) throw new Error("availability request failed");
      const data = await res.json();
      availabilityCache[dateStr] = data.availability || [];
      return availabilityCache[dateStr];
    } catch (e) {
      console.error("[availability] error", e);
      return [];
    }
  }

  function setPeopleOptions(maxPeople) {
    const peopleSelect = document.getElementById("people");
    if (!peopleSelect) return;

    const current = peopleSelect.value;
    const max =
      Math.max(1, Math.min(MAX_PER_HOUR, maxPeople || MAX_PER_HOUR));

    peopleSelect.innerHTML = '<option value="">Kies…</option>';
    for (let i = 1; i <= max; i++) {
      const opt = document.createElement("option");
      opt.value = String(i);
      opt.textContent = String(i);
      peopleSelect.appendChild(opt);
    }

    if (current && Number(current) <= max) {
      peopleSelect.value = current;
    }
  }

  function showSlots(session, dayAvailArr) {
    const slotsEl = document.getElementById("slots");
    const timeInput = document.getElementById("time");
    const timeHelp = document.getElementById("timeHelp");
    const msgEl = document.getElementById("resHelp");
    const peopleSelect = document.getElementById("people");

    if (!slotsEl) return;

    slotsEl.innerHTML = "";
    if (timeInput) timeInput.value = "";
    if (timeHelp) timeHelp.textContent = "";
    setPeopleOptions(MAX_PER_HOUR);

    const list =
      session === "diner"
        ? makeSlots("16:30", "21:00")
        : makeSlots("12:00", "16:15");

    const dateStr = dateValue();

    const dayMap = {};
    (dayAvailArr || []).forEach(function (h) {
      if (h.hour) {
        dayMap[h.hour] =
          typeof h.remaining === "number" ? h.remaining : MAX_PER_HOUR;
      }
    });

    list.forEach(function (t) {
      const hour = t.slice(0, 2);
      const hourKey = dateStr + "T" + hour + ":00";
      const remaining =
        dayMap[hourKey] != null ? dayMap[hourKey] : MAX_PER_HOUR;

      const b = document.createElement("button");
      b.type = "button";
      b.className = "slot";
      b.textContent = t;

      if (remaining <= 0) {
        b.classList.add("is-disabled");
        b.disabled = true;
      } else if (remaining <= 10) {
        b.classList.add("is-almost-full");
      } else if (remaining <= 15) {
        b.classList.add("is-medium");
      }

      if (remaining > 0) {
        b.addEventListener("click", function () {
          Array.from(slotsEl.querySelectorAll(".slot")).forEach(function (s) {
            s.classList.remove("is-selected");
          });
          b.classList.add("is-selected");
          if (timeInput) timeInput.value = t;
          if (timeHelp) timeHelp.textContent = "Gekozen tijd: " + t;

          let prev = 0;
          if (peopleSelect && peopleSelect.value) {
            prev = Number(peopleSelect.value);
          }

          setPeopleOptions(remaining);

          if (prev && prev > remaining && msgEl) {
            msgEl.textContent =
              "In dit uur zijn er nog " +
              remaining +
              " plaatsen. Pas het aantal personen aan.";
          }
        });
      }

      slotsEl.appendChild(b);
    });
  }

  async function setSession(session) {
    const tabLunch = document.getElementById("tabLunch");
    const tabDiner = document.getElementById("tabDiner");

    if (tabLunch) tabLunch.classList.toggle("is-active", session === "lunch");
    if (tabDiner) tabDiner.classList.toggle("is-active", session === "diner");

    const d = dateValue();
    const dayAvail = await fetchAvailability(d);
    showSlots(session, dayAvail);
  }

  async function submitReservationSafe() {
    const dateEl = document.getElementById("date");
    const timeEl = document.getElementById("time");
    const peopleEl = document.getElementById("people");
    const nameEl = document.getElementById("resName");
    const phoneEl = document.getElementById("resPhone");
    const notesEl = document.getElementById("resNotes");
    const msgEl = document.getElementById("resHelp");

    const date = dateEl ? dateEl.value : "";
    const time = timeEl ? timeEl.value : "";
    const pax = Number(peopleEl ? peopleEl.value : 0);
    const name = nameEl && nameEl.value ? nameEl.value.trim() : "";
    const phone = phoneEl && phoneEl.value ? phoneEl.value.trim() : "";
    const notes = notesEl && notesEl.value ? notesEl.value.trim() : "";

    if (!msgEl) return;

    if (isPastDate(date)) {
      msgEl.textContent = "Je kunt niet in het verleden reserveren.";
      return;
    }
    if (isWednesday(date)) {
      msgEl.textContent = "Woensdag zijn we gesloten. Kies een andere dag.";
      return;
    }
    if (isBlockedDate(date)) {
      msgEl.textContent =
        "Op deze datum kun je niet reserveren. Kies een andere dag.";
      return;
    }
    if (!date || !time || !pax || !name) {
      msgEl.textContent =
        "Vul alle verplichte velden in en kies een tijd.";
      return;
    }

    msgEl.textContent = "Bezig met boeken…";

    try {
      const r = await fetch(API_BASE + "/api/reserve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: date, time: time, pax: pax, name: name, phone: phone, notes: notes })
      });

      const data = await r.json();
      if (!data.ok) {
        if (r.status === 409 && data.remaining >= 0) {
          msgEl.textContent =
            "Dit tijdslot zit bijna vol (" +
            data.remaining +
            " plekken). Kies een andere tijd.";
        } else {
          msgEl.textContent = "Fout: " + (data.error || "Onbekende fout");
        }
        return;
      }

      msgEl.textContent = "✅ Reservering bevestigd!";

      const form = document.getElementById("resForm");
      if (form) form.reset();

      if (dateEl) dateEl.value = date;
      if (timeEl) timeEl.value = "";
      const timeHelp = document.getElementById("timeHelp");
      if (timeHelp) timeHelp.textContent = "";

      delete availabilityCache[date];
      const tabLunch = document.getElementById("tabLunch");
      let isLunch = false;
      if (tabLunch && tabLunch.classList.contains("is-active")) {
        isLunch = true;
      }
      const session = isLunch ? "lunch" : "diner";
      const dayAvail = await fetchAvailability(date);
      showSlots(session, dayAvail);
    } catch (err) {
      console.error(err);
      msgEl.textContent = "Er ging iets mis bij het boeken.";
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("resForm");
    const dateEl = document.getElementById("date");
    const tabLunch = document.getElementById("tabLunch");
    const tabDiner = document.getElementById("tabDiner");

    if (dateEl) {
      const base = new Date();
      base.setHours(0, 0, 0, 0);
      while (base.getDay() === 3) {
        base.setDate(base.getDate() + 1);
      }
      const firstAvailable = base.toISOString().slice(0, 10);

      dateEl.min = firstAvailable;
      if (
        !dateEl.value ||
        isPastDate(dateEl.value) ||
        isWednesday(dateEl.value) ||
        isBlockedDate(dateEl.value)
      ) {
        dateEl.value = firstAvailable;
      }

      if (window.flatpickr) {
        window.flatpickr(dateEl, {
          dateFormat: "Y-m-d",
          minDate: firstAvailable,
          defaultDate: firstAvailable,
          disable: [
            function (date) {
              return date.getDay() === 3;
            }
          ].concat(BLOCKED_DATES),
          locale: {
            firstDayOfWeek: 1
          }
        });
      }

      dateEl.addEventListener("change", function () {
        let isLunch = false;
        if (tabLunch && tabLunch.classList.contains("is-active")) {
          isLunch = true;
        }
        setSession(isLunch ? "lunch" : "diner");
      });
    }

    if (tabLunch) {
      tabLunch.addEventListener("click", function () {
        setSession("lunch");
      });
    }
    if (tabDiner) {
      tabDiner.addEventListener("click", function () {
        setSession("diner");
      });
    }

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        submitReservationSafe();
      });
    }

    setSession("lunch");
  });

  // ===== GOOGLE REVIEWS (via backend) =====
  document.addEventListener("DOMContentLoaded", async function () {
    const wrap = document.getElementById("reviewsTrack");
    const sum = document.getElementById("reviewSummary");
    const prev = document.getElementById("revPrev");
    const next = document.getElementById("revNext");

    if (!wrap || !sum || !prev || !next) return;

    try {
      const r = await fetch(API_BASE + "/api/reviews");
      const data = await r.json();
      const reviews = data.reviews || [];

      if (data.total) {
        sum.textContent =
          "Gemiddelde beoordeling: " +
          data.rating +
          " ★ (" +
          data.total +
          " reviews op Google)";
      }

      wrap.innerHTML = reviews
        .map(function (rev) {
          return (
            '<figure class="review">' +
            '<div class="stars">' +
            "★".repeat(rev.rating) +
            "☆".repeat(5 - rev.rating) +
            "</div>" +
            '<blockquote>“' +
            rev.text +
            "”</blockquote>" +
            "<figcaption>" +
            '<img class="review-avatar" src="' +
            rev.profile +
            '" alt="' +
            rev.author +
            '" />' +
            " – " +
            rev.author +
            " (" +
            rev.time +
            ")" +
            "</figcaption>" +
            "</figure>"
          );
        })
        .join("");

      const items = Array.from(wrap.querySelectorAll(".review"));
      let index = 0;

      function update() {
        items.forEach(function (el, i) {
          el.style.transform = "translateX(" + (i - index) * 100 + "%)";
        });
      }

      prev.addEventListener("click", function () {
        index = (index - 1 + items.length) % items.length;
        update();
      });

      next.addEventListener("click", function () {
        index = (index + 1) % items.length;
        update();
      });

      update();
    } catch (e) {
      console.error("Review error:", e);
      sum.textContent = "Kon reviews niet laden.";
    }
  });
})();
