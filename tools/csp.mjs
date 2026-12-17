// Schreibt in jede Seite unter startseite/ eine Content-Security-Policy als <meta>.
// Eingebettete Skripte werden über SHA-256 freigegeben, nie über 'unsafe-inline' oder 'unsafe-eval'.
// Nach jeder Änderung an einem <script>-Block: node tools/csp.mjs  (die CI prüft, dass nichts fehlt)
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";

const dir = new URL("../startseite/", import.meta.url);
const TURNSTILE = "https://challenges.cloudflare.com";
const SUPABASE = "https://*.supabase.co";

for (const f of readdirSync(dir).filter((x) => x.endsWith(".html"))) {
  let html = readFileSync(new URL(f, dir), "utf8");
  const hashes = [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g)]
    .map((m) => "'sha256-" + createHash("sha256").update(m[1], "utf8").digest("base64") + "'");
  const app = /vlori\.js/.test(html); // Seiten mit App-Kern sprechen mit Supabase
  const reg = f === "registrieren.html";
  const policy = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "form-action 'self'",
    "img-src 'self' data: blob:",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "script-src 'self' 'wasm-unsafe-eval' " + hashes.join(" ") + (reg ? " " + TURNSTILE : ""),
    "worker-src 'self' blob:",
    "connect-src 'self'" + (app ? " " + SUPABASE : ""),
    reg ? "frame-src " + TURNSTILE : "frame-src 'none'",
  ].join("; ").replace(/\s+;/g, ";");
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy}">`;
  if (/<meta http-equiv="Content-Security-Policy"[^>]*>/.test(html)) html = html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, meta);
  else html = html.replace(/(<meta charset="[^"]*">)/i, `$1\n${meta}`);
  writeFileSync(new URL(f, dir), html);
  console.log(f.padEnd(26), hashes.length, "Skript(e)");
}
