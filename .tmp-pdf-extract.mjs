import fs from "fs";
import { createRequire } from "module";
const require = createRequire(import.meta.url);

async function main() {
  const pdfjs = await import("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js");
  const lib = pdfjs.default || pdfjs;
  const data = new Uint8Array(fs.readFileSync("C:/Users/ncacd/Downloads/Factura_10000672525.pdf"));
  const pdf = await lib.getDocument({ data, disableWorker: true }).promise;
  const parts = [];
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const byY = {};
    for (const it of content.items || []) {
      const y = Math.round((it.transform && it.transform[5]) || 0);
      if (!byY[y]) byY[y] = [];
      byY[y].push({ str: String(it.str || ""), x: (it.transform && it.transform[4]) || 0 });
    }
    Object.keys(byY).map(Number).sort((a, b) => b - a).forEach((y) => {
      const row = byY[y].sort((a, b) => a.x - b.x).map((t) => t.str).join(" ").replace(/\s+/g, " ").trim();
      if (row) parts.push(row);
    });
  }
  fs.writeFileSync("C:/Amway/.tmp-invoice-lines.txt", parts.join("\n"), "utf8");
  console.log(parts.join("\n"));
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
