
# Integraties: Reserveringen → Google Calendar, F1, en GA4

## Google Calendar via Apps Script
1. Ga naar https://script.new en plak de code uit `apps_script_reserveren.js`.
2. Vervang `YOUR_CALENDAR_ID@group.calendar.google.com` door je agenda-id.
3. Deploy → New deployment → Web app → 'Anyone with the link' (of beperkt).
4. Kopieer de Web App URL en plak die in `js/main.js` (zoek op `PASTE_YOUR_APPS_SCRIPT_WEBAPP_URL_HERE`).

## F1 op je Events-pagina
1. Abonneer je in Google Calendar op een F1 kalender (maakt 'm zichtbaar).
2. Maak een Google API key en **beperk** 'm: alleen Calendar API + jouw domein.
3. Vul in `js/events.js`:
   - `YOUR_PUBLIC_F1_CAL_ID@group.calendar.google.com`
   - `YOUR_GOOGLE_API_KEY`
4. Verwijder `//` bij `loadF1FromGoogleCalendar();` om in te schakelen.

## Google Analytics 4
1. Vervang in `index.html` en `events.html` het ID `G-XXXXXXXXXX` door je Measurement ID.

## Veiligheid
- API key altijd beperken (HTTP referrers + Calendar API only).
- Geen OAuth client secrets of service-account keys in de browser.
- Reserveringen via Apps Script draaien server-side bij Google.
