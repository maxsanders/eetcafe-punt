// server.js
const express = require("express");
const { google } = require("googleapis");
const dayjs = require("dayjs");
const utc = require("dayjs/plugin/utc");
const tz = require("dayjs/plugin/timezone");
const cors = require("cors");
require("dotenv").config();

dayjs.extend(utc);
dayjs.extend(tz);

const app = express();

// ==== CORS instellen ====
// Origins die jouw API mogen aanroepen (Strato + lokaal)
const allowedOrigins = [
  "http://localhost:8000",
  "http://127.0.0.1:8000",
  "https://eetcafepunt.nl",
  "https://www.eetcafepunt.nl"
];

app.use(express.json());
app.use(
  cors({
    origin(origin, cb) {
      // Origin kan null zijn bij tools / server-side
      if (!origin || allowedOrigins.includes(origin)) {
        return cb(null, true);
      }
      return cb(null, false);
    }
  })
);

// ----- vanaf hier blijft jouw bestaande Google Calendar / routes code gewoon staan -----

// ---- Google Calendar setup ----
const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);
oauth2Client.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });
const calendar = google.calendar({ version: "v3", auth: oauth2Client });

const ENV_CAL_ID = process.env.CALENDAR_ID;
const MAX_PER_HOUR = Number(process.env.RES_MAX_PER_HOUR || 25);
const SLOT_MINUTES = Number(process.env.RES_SLOT_MINUTES || 90);
const TIMEZONE = process.env.TZ || "Europe/Amsterdam";

const ams = (dt) => dayjs.tz(dt, TIMEZONE);
const startOfDay = (d) => ams(`${d} 00:00`);
const endOfDay = (d) => ams(`${d} 23:59`);

async function resolveCalendarId() {
  // If explicitly provided, use it
  if (ENV_CAL_ID && ENV_CAL_ID.trim()) return ENV_CAL_ID.trim();
  // Else try primary
  return "primary";
}

async function getDayCounts(dateStr) {
  const calId = await resolveCalendarId();
  const res = await calendar.events.list({
    calendarId: calId,
    timeMin: startOfDay(dateStr).toISOString(),
    timeMax: endOfDay(dateStr).toISOString(),
    singleEvents: true,
    orderBy: "startTime",
  });
  const counts = {};
  for (const ev of res.data.items || []) {
    const s = ev.start?.dateTime || ev.start?.date;
    if (!s) continue;
    const start = dayjs(s);
    const hourKey = start.format("YYYY-MM-DDTHH:00");
    const pax = parseInt(ev.extendedProperties?.private?.pax || "1", 10);
    counts[hourKey] = (counts[hourKey] || 0) + pax;
  }
  return counts;
}

// Health
app.get("/api/health", (req, res) => res.json({ ok: true }));

// List calendars (debug)
app.get("/api/debug/calendars", async (req, res) => {
  try {
    const cals = await calendar.calendarList.list();
    res.json({
      ok: true,
      calendars: (cals.data.items || []).map(c => ({
        id: c.id, summary: c.summary, primary: !!c.primary, accessRole: c.accessRole
      })),
      using: ENV_CAL_ID || "primary"
    });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// Who am I (token/account) — debug via People API-lite using tokeninfo (not perfect)
app.get("/api/debug/tokeninfo", async (req, res) => {
  try {
    // Get a fresh access token to inspect. The googleapis lib manages it internally,
    // but we can at least attempt a call that requires auth to infer it works.
    const cals = await calendar.calendarList.list({ maxResults: 1 });
    res.json({ ok: true, hint: "Token works. You can check /api/debug/calendars for account calendars." });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

app.get("/api/availability", async (req, res) => {
  try {
    const date = req.query.date;
    if (!date) return res.status(400).json({ ok: false, error: "Missing date" });
    const reqDate = new Date(date + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (reqDate < today) {
      return res.status(400).json({ ok: false, error: "Geen beschikbaarheid voor data in het verleden." });
    }
    if (reqDate.getDay() === 3) {
      return res.status(400).json({ ok: false, error: "Woensdag gesloten." });
    }

    const counts = await getDayCounts(date);
    const result = [];

    for (let h = 0; h < 24; h++) {
        const hourKey = `${date}T${String(h).padStart(2, "0")}:00`;
        const booked = counts[hourKey] || 0;
        const remaining = Math.max(0, MAX_PER_HOUR - booked);
        result.push({
          hour: hourKey,
          remaining,
          slots: [
            { time: `${date}T${String(h).padStart(2, "0")}:00`, remaining },
            { time: `${date}T${String(h).padStart(2, "0")}:15`, remaining },
          ],
        });
      }

    res.json({ ok: true, maxPerHour: MAX_PER_HOUR, availability: result });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

app.post("/api/reserve", async (req, res) => {
  try {
    const { date, time, pax, name, phone, notes } = req.body || {};
    if (!date || !time || !pax || !name) {
      return res.status(400).json({ ok: false, error: "Missing fields" });
    }
    const reqDate = new Date(date + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (reqDate < today) {
      return res.status(400).json({ ok: false, error: "Je kunt niet in het verleden reserveren." });
    }
    if (reqDate.getDay() === 3) {
      return res.status(400).json({ ok: false, error: "Woensdag zijn we gesloten." });
    }

    const start = ams(`${date} ${time}`);
    const end = start.add(SLOT_MINUTES, "minute");
    const hourKey = start.format("YYYY-MM-DDTHH:00");
    const counts = await getDayCounts(date);
    const remaining = MAX_PER_HOUR - (counts[hourKey] || 0);
    if (pax > remaining) {
      return res.status(409).json({ ok: false, error: "Not enough capacity", remaining });
    }

    const calId = await resolveCalendarId();
    const event = {
      summary: `Reservering Eetcafé Punt (${pax}p)`,
      description: `Naam: ${name}\nTel: ${phone || "-"}\nOpmerking: ${notes || "-"}`,
   start: { dateTime: start.format("YYYY-MM-DDTHH:mm:ss"), timeZone: TIMEZONE },
  end:   { dateTime: end.format("YYYY-MM-DDTHH:mm:ss"),   timeZone: TIMEZONE },

      location: "Langeweg 2, 2371 EG Roelofarendsveen",
      extendedProperties: { private: { pax: String(pax), source: "website" } },
    };

    console.log("[Insert] calendarId=", calId, "event=", event);
    const created = await calendar.events.insert({ calendarId: calId, requestBody: event });
    console.log("[Insert OK]", created.data && { id: created.data.id, htmlLink: created.data.htmlLink });

    res.json({ ok: true, id: created.data.id, htmlLink: created.data.htmlLink });
  } catch (e) {
    console.error("[Insert ERROR]", e?.message || e);
    res.status(500).json({ ok: false, error: e.message });
  }
});

// helemaal onderaan server.js
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`API listening on port ${PORT}`);
});
