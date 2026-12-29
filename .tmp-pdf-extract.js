const fs = require("fs");
const pdfjs = require("./.tmp-pdf.min.js");

async function main() {
  const data = new Uint8Array(fs.readFileSync("C:/Users/ncacd/Downloads/Factura_10000672525.pdf"));
  const pdf = await pdfjs.getDocument({ data, disableWorker: true, useSystemFonts: true }).promise;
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
  fs.writeFileSync(".tmp-invoice-lines.txt", parts.join("\n"), "utf8");
  console.log(parts.join("\n"));
}
main().catch((err) => {
  console.error(err && err.stack || err);
  process.exit(1);
});
