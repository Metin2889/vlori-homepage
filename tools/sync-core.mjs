// Übernimmt startseite/vlori.js (Match Score, Fristen, Namen) in die Edge Function,
// damit Website und Benachrichtigungen mit derselben Rechnung arbeiten.
// Aufruf nach jeder Änderung an vlori.js:  node tools/sync-core.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "startseite/vlori.js"), "utf8");
const out =
  "// Automatisch erzeugt aus startseite/vlori.js – nicht von Hand ändern.\n" +
  "// Neu erzeugen mit: node tools/sync-core.mjs\n" +
  "// Browser-Namen werden hier abgeschirmt; gebraucht werden nur Match Score, Fristen und Formatierung.\n" +
  "const window = {};\nconst document = undefined;\nconst localStorage = undefined;\nconst location = undefined;\n" +
  src +
  "\nexport const V = window.V;\n";
writeFileSync(join(root, "supabase/functions/_shared/vlori-core.js"), out);
console.log("supabase/functions/_shared/vlori-core.js aktualisiert");
