const API_KEY = "AIzaSyDTn2yzEMYzz680eRmpswqMp98d9kJyZBo";
const PROJECT = "latribu365";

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
    Object.keys(v.mapValue.fields || {}).forEach((k) => { out[k] = decodeValue(v.mapValue.fields[k]); });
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
const token = auth.idToken;
const url = "https://firestore.googleapis.com/v1/projects/" + PROJECT + "/databases/(default)/documents/empresarios/nmxyz14fz796d";
const current = decodeDoc(await (await fetch(url, { headers: { Authorization: "Bearer " + token } })).json());
const state = current.state || {};
state.clients = Array.isArray(state.clients) ? state.clients : [];
if (!state.clients.some((c) => c && (c.id === "cmy1yxt5pf9su" || c.name === "Dario"))) {
  state.clients.push({
    id: "cmy1yxt5pf9su",
    name: "Dario",
    shortName: "Dario",
    phone: "",
    email: "",
    address: "",
    promise: "",
    legacy: false,
  });
}
const patchUrl = url + "?updateMask.fieldPaths=authUid&updateMask.fieldPaths=authUids&updateMask.fieldPaths=personId&updateMask.fieldPaths=state";
const res = await fetch(patchUrl, {
  method: "PATCH",
  headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
  body: JSON.stringify({
    fields: {
      authUid: encodeValue(current.authUid || ""),
      authUids: encodeValue(current.authUids || []),
      personId: encodeValue(current.personId || "nmxyz14fz796d"),
      state: encodeValue(state),
    },
  }),
});
const saved = decodeDoc(await res.json());
if (!res.ok) throw new Error("patch failed");
const st = saved.state || {};
console.log(JSON.stringify({
  clients: (st.clients || []).map((c) => c.name),
  sales: (st.sales || []).length,
  purchases: (st.purchases || []).length,
}, null, 2));
