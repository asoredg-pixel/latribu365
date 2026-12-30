const API_KEY = "AIzaSyDTn2yzEMYzz680eRmpswqMp98d9kJyZBo";
const PROJECT = "latribu365";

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
  Object.keys((doc && doc.fields) || {}).forEach((k) => { out[k] = decodeValue(doc.fields[k]); });
  return out;
}

const login = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + API_KEY, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "573212007484@phone.latribu365.app", password: "000000", returnSecureToken: true }),
});
const auth = await login.json();
if (!auth.idToken) throw new Error("admin-login-failed");
const res = await fetch("https://firestore.googleapis.com/v1/projects/" + PROJECT + "/databases/(default)/documents/empresarios/nmxyz14fz796d", {
  headers: { Authorization: "Bearer " + auth.idToken },
});
const doc = decodeDoc(await res.json());
const st = doc.state || {};
console.log(JSON.stringify({
  clients: st.clients || [],
  sales: st.sales || [],
  keys: Object.keys(st),
  consumption: (st.consumption || []).length,
  debts: (st.debts || []).length,
  cashMoves: (st.cashMoves || []).length,
  sources: (st.sources || []).length,
  products: (st.products || []).length,
}, null, 2));
