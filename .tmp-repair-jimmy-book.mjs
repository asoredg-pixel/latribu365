const API_KEY = "AIzaSyDTn2yzEMYzz680eRmpswqMp98d9kJyZBo";
const PROJECT = "latribu365";
const JIMMY_ID = "nmxyz14fz796d";

function encodeValue(value) {
  if (value === null || value === undefined) return { nullValue: null };
  if (typeof value === "string") return { stringValue: value };
  if (typeof value === "boolean") return { booleanValue: value };
  if (typeof value === "number") {
    if (Number.isInteger(value)) return { integerValue: String(value) };
    return { doubleValue: value };
  }
  if (Array.isArray(value)) return { arrayValue: { values: value.map(encodeValue) } };
  if (typeof value === "object") {
    const fields = {};
    Object.keys(value).forEach((key) => {
      if (value[key] === undefined) return;
      fields[key] = encodeValue(value[key]);
    });
    return { mapValue: { fields } };
  }
  return { stringValue: String(value) };
}

function decodeValue(v) {
  if (v == null) return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("nullValue" in v) return null;
  if ("timestampValue" in v) return v.timestampValue;
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(decodeValue);
  if ("mapValue" in v) {
    const out = {};
    const fields = v.mapValue.fields || {};
    Object.keys(fields).forEach((k) => { out[k] = decodeValue(fields[k]); });
    return out;
  }
  return v;
}

function decodeDoc(doc) {
  const out = {};
  const fields = (doc && doc.fields) || {};
  Object.keys(fields).forEach((k) => { out[k] = decodeValue(fields[k]); });
  return out;
}

function idSet(list) {
  const out = {};
  (list || []).forEach((row) => { if (row && row.id) out[String(row.id)] = true; });
  return out;
}

function dropCopied(list, ids) {
  return (list || []).filter((row) => !(row && row.id && ids[String(row.id)]));
}

function strip(book, admin) {
  const next = JSON.parse(JSON.stringify(book || {}));
  next.sales = dropCopied(next.sales, idSet(admin.sales));
  next.purchases = dropCopied(next.purchases, idSet(admin.purchases));
  next.clients = dropCopied(next.clients, idSet(admin.clients));
  next.payments = dropCopied(next.payments, idSet(admin.payments));
  next.debts = dropCopied(next.debts, idSet(admin.debts));
  next.cashMoves = dropCopied(next.cashMoves, idSet(admin.cashMoves));
  next.consumption = dropCopied(next.consumption, idSet(admin.consumption));
  next.sources = dropCopied(next.sources, idSet(admin.sources));
  next.cashWallets = dropCopied(next.cashWallets, idSet(admin.cashWallets));
  const kept = {};
  Object.keys(next.checkins || {}).forEach((iso) => {
    if (!(admin.checkins || {})[iso]) kept[iso] = next.checkins[iso];
  });
  next.checkins = kept;
  next.settings = next.settings || {};
  next.settings.owner = "Jimmy Santos";
  next.settings.businessName = "Lexus";
  next.settings.ownerPhone = "+573122540135";
  next.settings.role = "member";
  return next;
}

async function adminToken() {
  const res = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + API_KEY, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "573212007484@phone.latribu365.app",
      password: "000000",
      returnSecureToken: true,
    }),
  });
  const body = await res.json();
  if (!body.idToken) throw new Error("admin-login-failed");
  return body.idToken;
}

async function fsGet(token, path) {
  const url = "https://firestore.googleapis.com/v1/projects/" + PROJECT + "/databases/(default)/documents/" + path;
  const res = await fetch(url, { headers: { Authorization: "Bearer " + token } });
  const body = await res.json();
  if (!res.ok) throw new Error("get " + path + " " + res.status);
  return decodeDoc(body);
}

async function fsPatchBook(token, path, doc) {
  const url = "https://firestore.googleapis.com/v1/projects/" + PROJECT + "/databases/(default)/documents/" + path
    + "?updateMask.fieldPaths=authUid&updateMask.fieldPaths=authUids&updateMask.fieldPaths=personId&updateMask.fieldPaths=state";
  const fields = {
    authUid: encodeValue(doc.authUid || ""),
    authUids: encodeValue(doc.authUids || []),
    personId: encodeValue(doc.personId || JIMMY_ID),
    state: encodeValue(doc.state || {}),
  };
  const res = await fetch(url, {
    method: "PATCH",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify({ fields }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error("patch " + res.status + " " + JSON.stringify(body.error || body));
  return decodeDoc(body);
}

const token = await adminToken();
const adminDoc = await fsGet(token, "negocio/latribu365");
const jimmyDoc = await fsGet(token, "empresarios/" + JIMMY_ID);
const adminState = adminDoc.state || {};
const before = jimmyDoc.state || {};
const cleaned = strip(before, adminState);
const saved = await fsPatchBook(token, "empresarios/" + JIMMY_ID, {
  authUid: jimmyDoc.authUid,
  authUids: jimmyDoc.authUids,
  personId: JIMMY_ID,
  state: cleaned,
});
const after = saved.state || {};
const adminAfter = (await fsGet(token, "negocio/latribu365")).state || {};
console.log(JSON.stringify({
  before: {
    sales: (before.sales || []).length,
    purchases: (before.purchases || []).length,
    clients: (before.clients || []).length,
    payments: (before.payments || []).length,
    checkins: Object.keys(before.checkins || {}).length,
  },
  after: {
    owner: after.settings && after.settings.owner,
    biz: after.settings && after.settings.businessName,
    sales: (after.sales || []).length,
    purchases: (after.purchases || []).length,
    clients: (after.clients || []).map((c) => c.name),
    saleClients: (after.sales || []).map((s) => ({ date: s.date, product: s.product, client: s.client, by: s.by })),
    payments: (after.payments || []).length,
    checkins: Object.keys(after.checkins || {}).length,
  },
  adminStill: {
    sales: (adminAfter.sales || []).length,
    purchases: (adminAfter.purchases || []).length,
    owner: adminAfter.settings && adminAfter.settings.owner,
  },
}, null, 2));
