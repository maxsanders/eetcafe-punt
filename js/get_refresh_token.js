// get_refresh_token_full.js
const { google } = require("googleapis");
const readline = require("readline");
const fs = require("fs");
require("dotenv").config();

console.log("CFG",
  "\nCLIENT_ID     =", process.env.GOOGLE_CLIENT_ID,
  "\nREDIRECT_URI  =", process.env.GOOGLE_REDIRECT_URI
);

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

// Alleen nodig om events te kunnen inserten
const SCOPES = ["https://www.googleapis.com/auth/calendar"];

const url = oauth2Client.generateAuthUrl({
  access_type: "offline",
  prompt: "consent select_account",
  scope: SCOPES,
});

console.log("\n👉 Open in INCOGNITO:\n", url);

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.question("\nPlak de HELE redirect-URL of alleen de code: ", async (input) => {
  try {
    let code = (input || "").trim();
    if (/^https?:\/\//i.test(code)) {
      const u = new URL(code);
      const err = u.searchParams.get("error");
      if (err) throw new Error(`Google error: ${err} (${u.searchParams.get("error_description") || "geen beschrijving"})`);
      code = u.searchParams.get("code") || "";
    }
    if (!code) throw new Error("Geen code gevonden.");

    const { tokens } = await oauth2Client.getToken(code);

    console.log("\n✅ Access Token:");
    console.log(tokens.access_token || "(geen)");
    console.log("\n🔁 Refresh Token (volledig):");
    console.log(tokens.refresh_token || "(geen)");

    // Schrijf hem ook naar bestand (handig kopiëren)
    if (tokens.refresh_token) {
      fs.writeFileSync("refresh_token.txt", tokens.refresh_token, "utf8");
      console.log('\n💾 Opgeslagen in refresh_token.txt');
      console.log('➡️  Voeg in .env toe:');
      console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`);
    } else {
      console.log("\n⚠️ Geen refresh_token ontvangen. Verwijder oude toestemming en probeer opnieuw.");
    }
  } catch (e) {
    console.error("\n❌ Fout:", e.message);
  } finally {
    rl.close();
  }
});
