const API_KEY = "AIzaSyDTn2yzEMYzz680eRmpswqMp98d9kJyZBo";
const PROJECT = "latribu365";

async function anonToken() {
  const res = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + API_KEY, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ returnSecureToken: true }),
  });
  const body = await res.json();
  if (!body.idToken) throw new Error("anon failed " + JSON.stringify(body));
  return body.idToken;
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
  const out = { _id: String(doc.name || "").split("/").pop() };
  const fields = doc.fields || {};
  Object.keys(fields).forEach((k) => { out[k] = decodeValue(fields[k]); });
  return out;
}

async function fsGet(token, path) {
  const url = "https://firestore.googleapis.com/v1/projects/" + PROJECT + "/databases/(default)/documents/" + path;
  const res = await fetch(url, { headers: { Authorization: "Bearer " + token } });
  const body = await res.json();
  return { status: res.status, body };
}

async function fsList(token, path) {
  const url = "https://firestore.googleapis.com/v1/projects/" + PROJECT + "/databases/(default)/documents/" + path + "?pageSize=100";
  const res = await fetch(url, { headers: { Authorization: "Bearer " + token } });
  const body = await res.json();
  return { status: res.status, body };
}

function slimPerson(p) {
  return {
    id: p.id || p._id,
    name: p.name || "",
    profileName: p.profileName || "",
    businessName: p.businessName || "",
    phone: p.authPhone || p.phone || "",
    status: p.status || "",
    authUid: p.authUid || "",
    authUids: p.authUids || [],
    authEmail: p.authEmail || "",
    authLoginEmail: p.authLoginEmail || "",
    amwayCode: p.amwayCode || p.invite || "",
    sponsorId: p.sponsorId || "",
  };
}

function bookSummary(state) {
  const st = state || {};
  const sales = Array.isArray(st.sales) ? st.sales : [];
  const purchases = Array.isArray(st.purchases) ? st.purchases : [];
  const dates = {};
  sales.forEach((s) => { const d = String((s && s.date) || ""); dates[d] = (dates[d] || 0) + 1; });
  const lastSales = sales.slice(-5).map((s) => ({ date: s.date, product: s.product, client: s.client, amount: s.amount || s.total }));
  const lastBuys = purchases.slice(-5).map((p) => ({ date: p.date, product: p.product, document: p.document, qty: p.qty }));
  return {
    owner: st.settings && st.settings.owner,
    businessName: st.settings && st.settings.businessName,
    role: st.settings && st.settings.role,
    phone: st.settings && st.settings.ownerPhone,
    sales: sales.length,
    purchases: purchases.length,
    clients: (st.clients || []).length,
    saleDates: dates,
    lastSales,
    lastBuys,
  };
}

const token = await anonToken();
const red = await fsList(token, "red");
const people = ((red.body.documents) || []).map(decodeDoc).map(slimPerson);
const adminDoc = people.find((p) => p.id === "admin") || null;
const jimmy = people.find((p) => p.id === "nmxyz14fz796d") || people.find((p) => String(p.phone).replace(/\D+/g, "").includes("3122540135"));
const negocio = await fsGet(token, "negocio/latribu365");
const adminState = negocio.body.fields && negocio.body.fields.state ? decodeValue(negocio.body.fields.state) : null;
const jimmyBook = await fsGet(token, "empresarios/nmxyz14fz796d");
const adminUid = adminDoc && adminDoc.authUid;
const jimmyUid = jimmy && jimmy.authUid;
const uidOverlap = [];
people.forEach((p) => {
  (p.authUids || []).concat(p.authUid ? [p.authUid] : []).forEach((uid) => {
    if (!uid) return;
    people.forEach((q) => {
      if (q.id === p.id) return;
      const ids = (q.authUids || []).concat(q.authUid ? [q.authUid] : []);
      if (ids.indexOf(uid) >= 0) uidOverlap.push({ uid, a: p.id, b: q.id });
    });
  });
});

console.log(JSON.stringify({
  redStatus: red.status,
  peopleCount: people.length,
  people,
  adminDoc,
  jimmy,
  adminUidOnJimmy: !!(jimmy && adminUid && ((jimmy.authUids || []).indexOf(adminUid) >= 0 || jimmy.authUid === adminUid)),
  jimmyUidOnAdmin: !!(adminDoc && jimmyUid && ((adminDoc.authUids || []).indexOf(jimmyUid) >= 0 || adminDoc.authUid === jimmyUid)),
  uidOverlap: uidOverlap.filter((row, i, arr) => arr.findIndex((x) => x.uid === row.uid && ((x.a === row.a && x.b === row.b) || (x.a === row.b && x.b === row.a))) === i),
  negocioStatus: negocio.status,
  adminBook: bookSummary(adminState),
  jimmyBookStatus: jimmyBook.status,
  jimmyBookError: jimmyBook.body && jimmyBook.body.error ? jimmyBook.body.error.message : "",
}, null, 2));
