const fs = require("fs");
const vm = require("vm");
const path = require("path");

const root = __dirname;
const catalogSrc = fs.readFileSync(path.join(root, "js/catalog.js"), "utf8");
const appSrc = fs.readFileSync(path.join(root, "js/app.js"), "utf8");
const invoiceText = fs.readFileSync(path.join(root, ".tmp-invoice-lines.txt"), "utf8");

function sliceFn(src, startNeedle, endNeedle) {
  const start = src.indexOf(startNeedle);
  const end = src.indexOf(endNeedle, start + startNeedle.length);
  if (start < 0 || end < 0) throw new Error("No pude extraer " + startNeedle);
  return src.slice(start, end);
}

const block = [
  sliceFn(appSrc, "  function foldSearch(s) {", "  function textMatch("),
  sliceFn(appSrc, "  function normalizeInvoiceBlob(text) {", "  function compraUsesBuyLines("),
  "function parseMoney(s) { var t = String(s ?? '').trim(); if (!t) return 0; if (t.indexOf(',') >= 0) t = t.replace(/\\./g, '').replace(',', '.'); else if (/^\\d{1,3}(\\.\\d{3})+$/.test(t)) t = t.replace(/\\./g, ''); var n = Number(t); return Number.isFinite(n) ? n : NaN; }",
].join("\n");

const sandbox = {
  window: {},
  db: { products: [] },
  console,
};
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(catalogSrc, sandbox);
vm.runInContext(block + "\nthis.parseAmwayInvoiceText = parseAmwayInvoiceText; this.matchProductFromInvoice = matchProductFromInvoice; this.normalizeProductCode = normalizeProductCode; this.packUnitCount = packUnitCount;", sandbox);

const parsed = sandbox.parseAmwayInvoiceText(invoiceText);
const loc = parsed.lines.filter(function (row) { return /L\.O\.C|Multiusos|Cocina/i.test(row.product); });
const xs = parsed.lines.filter(function (row) { return /XS|Cranberry/i.test(row.product); });
const paid = parsed.lines.reduce(function (s, row) { return s + Number(row.amount || 0); }, 0);
const net = parsed.lines.reduce(function (s, row) { return s + Number(row.lineNet || 0); }, 0);
const iva = parsed.lines.reduce(function (s, row) { return s + Number(row.ivaAmount || 0); }, 0);

const report = {
  document: parsed.document,
  date: parsed.date,
  points: parsed.buyPoints,
  lineCount: parsed.lines.length,
  loc: loc,
  xs: xs,
  first: parsed.lines[0],
  locCodeNorm: sandbox.normalizeProductCode("E0001S"),
  oldPrefixWouldHitCocina: "l.o.c. limpiador concentrado multiusos".indexOf("l.o.c. limpiador c") === 0,
  totals: { paid: paid, net: net, iva: iva },
  lines: parsed.lines.map(function (row) {
    return {
      product: row.product,
      code: row.code,
      invoiceCode: row.invoiceCode,
      qty: row.qty,
      pack: row.pack,
      invoiceQty: row.invoiceQty,
      iva: row.iva,
      unitNet: row.unitNet,
      lineNet: row.lineNet,
      ivaAmount: row.ivaAmount,
      amount: row.amount,
    };
  }),
};

const fail = [];
if (parsed.lines.length !== 18) fail.push("lineCount " + parsed.lines.length);
if (!loc.length || loc[0].product !== "L.O.C. Concentrado Multiusos" || loc[0].code !== "E0001") fail.push("LOC mismatch " + JSON.stringify(loc));
if (!xs.length || xs[0].product !== "XS Bebida Energizante Cranberry Grape" || String(xs[0].qty) !== "12" || String(xs[0].amount) !== "0" || Number(xs[0].iva) !== 0) fail.push("XS mismatch " + JSON.stringify(xs));
if (parsed.lines.some(function (row) { return row.code === "109857" || /Cocina/i.test(row.product); })) fail.push("mapped to cocina");
const omega = parsed.lines.filter(function (row) { return row.code === "122173"; })[0];
if (!omega || Number(omega.iva) !== 19 || !(Number(omega.ivaAmount) > 0) || !(Number(omega.unitNet) > 0)) fail.push("omega tax " + JSON.stringify(omega));
if (parsed.lines.some(function (row) { return row.code !== "127005" && Number(row.iva) !== 19; })) fail.push("some line missing iva 19");

fs.writeFileSync(path.join(root, ".tmp-invoice-parse-report.json"), JSON.stringify({ fail: fail, report: report }, null, 2));
console.log(fail.length ? "FAIL " + fail.join(" | ") : "OK");
console.log(JSON.stringify({ loc: loc[0], xs: xs[0], totals: report.totals, lines: report.lineCount, date: parsed.date, doc: parsed.document, pts: parsed.buyPoints }, null, 2));
if (fail.length) process.exit(1);
