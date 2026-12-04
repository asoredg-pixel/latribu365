import fs from "fs";

const SKIP = new Set([
  "demo",
  "prueba_ce",
  "libros-fundadores",
  "negocio",
  "kit-de-inicio-y-catalogo",
  "frequentbuyersop",
]);

const PLACE = {
  "daily-mas-1": ["Nutrición", "Daily + 1", 1],
  "programa-nutrihabitos": ["Nutrición", "Programa NutriHábitos", 1],
  "suplementos-dietarios": ["Nutrición", "Suplementos Dietarios", 1],
  "suplementos-alimenticios": ["Nutrición", "Suplementos Dietarios", 1],
  "alimentos": ["Nutrición", "Alimentos", 1],
  "alimentos-y-bebidas": ["Nutrición", "Alimentos", 2],
  "bebidas-energizantes": ["Nutrición", "Bebidas Energizantes", 1],
  "fitoterapeutico": ["Nutrición", "Fitoterapéutico", 1],
  "omega-mas-1": ["Nutrición", "Suplementos Dietarios", 1],
  "nutricion": ["Nutrición", "Suplementos Dietarios", 2],
  "limpiadores": ["Cuidado de la Piel", "Limpiadores", 1],
  "tonicos": ["Cuidado de la Piel", "Tónicos", 1],
  "sueros-y-mascarillas": ["Cuidado de la Piel", "Sueros y Mascarillas", 1],
  "serum-y-mascarillas": ["Cuidado de la Piel", "Sueros y Mascarillas", 1],
  "hidratantes": ["Cuidado de la Piel", "Hidratantes", 1],
  "cuidado-para-los-ojos": ["Cuidado de la Piel", "Cuidado para los Ojos", 1],
  "protectores-solares": ["Cuidado de la Piel", "Protectores Solares", 1],
  "cuidado-de-la-piel": ["Cuidado de la Piel", "Hidratantes", 2],
  "maquillaje-rostro": ["Maquillaje", "Rostro", 1],
  "maquillaje-ojos": ["Maquillaje", "Ojos", 1],
  "maquillaje-labios": ["Maquillaje", "Labios", 1],
  "maquillaje-festival-belleza": ["Maquillaje", "Rostro", 2],
  "maquillaje": ["Maquillaje", "Rostro", 2],
  "cabello": ["Cuidado Personal", "Cabello", 1],
  "higiene-bucal": ["Cuidado Personal", "Higiene Bucal", 1],
  "cuerpo": ["Cuidado Personal", "Cuerpo", 1],
  "cuidado-personal": ["Cuidado Personal", "Cuerpo", 2],
  "lavanderia": ["Hogar", "Lavandería", 1],
  "superficies": ["Hogar", "Superficies", 1],
  "lavaplatos": ["Hogar", "Lavaplatos", 1],
  "accesorios": ["Hogar", "Accesorios", 1],
  "hogar": ["Hogar", "Superficies", 2],
  "bolsas-y-accesorios": ["Otros", "Bolsas y Accesorios", 1],
  "otros": ["Otros", "Otros", 2],
  "amway-promociones": ["Promociones", "Paquetes", 3],
};

async function text(url) {
  const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0", "accept-language": "es-CO" } });
  if (!res.ok) throw new Error(res.status + " " + url);
  return res.text();
}

function cleanCode(code) {
  const raw = String(code || "").toUpperCase();
  const base = raw.replace(/(SP|CO|S|V|D|E)$/, "");
  if (base && base !== raw && base.length >= 4) return base;
  return raw;
}

function parseProduct(html, url) {
  if (html.includes('"notFoundPage":true')) return null;
  const title = (html.match(/<title>([^<]+)<\/title>/) || [])[1] || "";
  const name = title.replace(/\s*\|\s*Amway.*$/i, "").replace(/\s+/g, " ").trim()
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const fromUrl = decodeURIComponent(url.split("/").filter(Boolean).pop() || "");
  const code = cleanCode(fromUrl);
  const priceMatch = html.match(/priceIncludingTax\\":(\d+(?:\.\d+)?)/) || html.match(/"priceIncludingTax":(\d+(?:\.\d+)?)/);
  const price = priceMatch ? Math.round(Number(priceMatch[1])) : 0;
  if (!name || !code || !(price > 0)) return null;
  return { code, name, price };
}

const index = await text("https://www.amway.com.co/sitemap.xml");
const locs = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const categories = locs.filter((u) => /products\.xml\?category=/i.test(u));
const found = new Map();

for (const loc of categories) {
  const slug = decodeURIComponent((loc.split("category=")[1] || "").split("&")[0]).toLowerCase();
  if (SKIP.has(slug) || !PLACE[slug]) continue;
  let xml = "";
  try {
    xml = await text(loc);
  } catch (err) {
    console.log("SITEMAP", slug, err.message);
    continue;
  }
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  for (const url of urls) {
    const prev = found.get(url);
    const place = PLACE[slug];
    if (!prev || place[2] < prev.rank) found.set(url, { url, line: place[0], item: place[1], rank: place[2] });
  }
}

const solutions = locs.filter((u) => /products\.xml\?solution=/i.test(u));
for (const loc of solutions) {
  let xml = "";
  try {
    xml = await text(loc);
  } catch (err) {
    console.log("SOLUTION", err.message);
    continue;
  }
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  for (const url of urls) {
    if (!found.has(url)) found.set(url, { url, line: "Promociones", item: "Paquetes", rank: 3 });
  }
}

const jobs = [...found.values()];
console.log("PAGES", jobs.length);
const items = [];
let cursor = 0;
async function worker() {
  while (cursor < jobs.length) {
    const job = jobs[cursor++];
    try {
      const html = await text(job.url);
      const row = parseProduct(html, job.url);
      if (!row) {
        console.log("SKIP", job.url);
        continue;
      }
      let line = job.line;
      let item = job.item;
      if (/camiseta|gorra|gua sha|mango largo/i.test(row.name)) {
        line = "Otros";
        item = "Bolsas y Accesorios";
      }
      items.push({ code: row.code, name: row.name, line: line, item: item, price: row.price });
      console.log("OK", row.code, row.price, row.name);
    } catch (err) {
      console.log("ERR", job.url, err.message);
    }
  }
}
await Promise.all([worker(), worker(), worker(), worker(), worker(), worker()]);

const byCode = new Map();
for (const item of items) {
  const key = item.code.toUpperCase();
  if (!byCode.has(key)) byCode.set(key, item);
}
const list = [...byCode.values()].sort((a, b) => a.name.localeCompare(b.name, "es"));
if (list.length < 40) {
  console.error("Pocas referencias:", list.length);
  process.exit(1);
}
const bogota = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const month = bogota.slice(0, 7);
const body = "/* Precio sugerido al público, en pesos, tomado de amway.com.co. Se revisa el día 1, los domingos y los miércoles a la 1 a. m. */\nwindow.TRIBU_MARKET = " + JSON.stringify({ month: month, updated: bogota, items: list }) + ";\n";
fs.writeFileSync(new URL("../js/market.js", import.meta.url), body);
console.log("WROTE", list.length, month);
