function renderEvents(items){
  const listEl = document.getElementById('eventsList');
  const countEl = document.getElementById('eventsCount');
  if (!listEl) return;
  listEl.innerHTML = items.map(e => `
    <article class="card">
      <img class="card__media" src="${e.img}" alt="${e.title}" loading="lazy" />
      <div class="card__body">
        <span class="pill">${e.tag}</span>
        <h3>${e.title}</h3>
        <p class="meta">${e.date}${e.time ? ' • '+e.time : ''}</p>
      </div>
    </article>
  `).join('');
  if (countEl) countEl.textContent = items.length;
}

const EVENTS = [
  { title:'Formule 1 – Grand Prix Zandvoort Kijkavond', date:'Zo 31 augustus', time:'18:00', tag:'Sport', img:'assets/events/f1.jpg' },
  { title:'Pubquiz – Speel mee met je team', date:'Do 1e van de maand', time:'20:00', tag:'Quiz', img:'assets/events/quiz.jpg' },
  { title:'Live Muziek – Henk Dissel', date:'Za 14 december', time:'21:00', tag:'Muziek', img:'assets/events/music.jpg' },
  { title:'Kerst Borrel', date:'Vrij 20 december', time:'17:00', tag:'Actie', img:'assets/events/kerst.jpg' },
];
renderEvents(EVENTS);

// Optional: F1 from Google Calendar (placeholders)
async function loadF1FromGoogleCalendar() {
  const calendarId = 'YOUR_PUBLIC_F1_CAL_ID@group.calendar.google.com';
  const apiKey = 'YOUR_GOOGLE_API_KEY';
  const timeMin = new Date().toISOString();
  const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?key=${apiKey}&singleEvents=true&orderBy=startTime&timeMin=${encodeURIComponent(timeMin)}`;
  try{
    const res = await fetch(url);
    const data = await res.json();
    if (!Array.isArray(data.items)) return;
    const f1 = data.items.map(ev => ({
      title: ev.summary || 'F1 Grand Prix',
      date: (ev.start?.date || ev.start?.dateTime || '').slice(0,10),
      time: ev.start?.dateTime ? new Date(ev.start.dateTime).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) : '',
      tag: 'F1',
      img: 'assets/events/f1.jpg'
    }));
    // prepend F1
    const list = document.getElementById('eventsList');
    if (list) {
      const html = f1.slice(0,6).map(e => `
        <article class="card">
          <img class="card__media" src="${e.img}" alt="${e.title}" loading="lazy" />
          <div class="card__body">
            <span class="pill">${e.tag}</span>
            <h3>${e.title}</h3>
            <p class="meta">${e.date}${e.time ? ' • '+e.time : ''}</p>
          </div>
        </article>
      `).join('');
      list.innerHTML = html + list.innerHTML;
    }
  }catch(e){ console.warn('F1 fetch error', e); }
}
// loadF1FromGoogleCalendar(); // remove // to enable
