const { onRequest } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");

admin.initializeApp();

function digitsOf(value) {
  return String(value || "").replace(/\D+/g, "");
}

function canonPhone(value) {
  var digits = digitsOf(value);
  if (digits.length === 10) return "57" + digits;
  if (digits.indexOf("57") === 0 && digits.length === 12) return digits;
  return digits;
}

function phoneEmails(value) {
  var canon = canonPhone(value);
  var emails = [];
  if (canon) emails.push(canon + "@phone.latribu365.app");
  if (canon.indexOf("57") === 0 && canon.length === 12) {
    emails.push(canon.slice(2) + "@phone.latribu365.app");
  }
  var raw = digitsOf(value);
  if (raw && emails.indexOf(raw + "@phone.latribu365.app") < 0) {
    emails.push(raw + "@phone.latribu365.app");
  }
  return emails;
}

function newPassword() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function findPhoneUser(phone) {
  var emails = phoneEmails(phone);
  var lastErr = null;
  for (var i = 0; i < emails.length; i++) {
    try {
      return await admin.auth().getUserByEmail(emails[i]);
    } catch (err) {
      lastErr = err;
      if (!err || err.code !== "auth/user-not-found") throw err;
    }
  }
  var missing = lastErr || new Error("missing");
  missing.code = "auth/user-not-found";
  throw missing;
}

exports.recoverPassword = onRequest({
  cors: ["https://asoredg-pixel.github.io"],
  region: "us-central1",
}, async function (req, res) {
  if (req.method === "OPTIONS") {
    res.status(204).send("");
    return;
  }
  if (req.method !== "POST") {
    res.status(405).json({ error: "method" });
    return;
  }
  try {
    const header = String(req.get("Authorization") || "");
    const token = header.indexOf("Bearer ") === 0 ? header.slice(7) : "";
    if (!token) {
      res.status(401).json({ error: "auth" });
      return;
    }
    const decoded = await admin.auth().verifyIdToken(token);
    const tokenPhone = canonPhone(decoded.phone_number || "");
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const want = canonPhone(body.phone || "");
    if (!tokenPhone || !want || tokenPhone !== want) {
      res.status(403).json({ error: "phone" });
      return;
    }
    const user = await findPhoneUser(tokenPhone);
    const password = newPassword();
    await admin.auth().updateUser(user.uid, { password: password });
    res.json({ ok: true, password: password, channel: "phone" });
  } catch (err) {
    const code = err && err.code;
    if (code === "auth/user-not-found") {
      res.status(404).json({ error: "missing" });
      return;
    }
    res.status(500).json({ error: "recover" });
  }
});

function isAdminToken(decoded) {
  var email = String((decoded && decoded.email) || "");
  return email === "573212007484@phone.latribu365.app" || email === "3212007484@phone.latribu365.app";
}

async function findAccountUser(body) {
  var uid = String((body && body.uid) || "");
  if (uid) {
    try {
      return await admin.auth().getUser(uid);
    } catch (err) {
      if (!err || err.code !== "auth/user-not-found") throw err;
    }
  }
  return findPhoneUser((body && body.phone) || "");
}

exports.adminSetPassword = onRequest({
  cors: ["https://asoredg-pixel.github.io"],
  region: "us-central1",
}, async function (req, res) {
  if (req.method === "OPTIONS") {
    res.status(204).send("");
    return;
  }
  if (req.method !== "POST") {
    res.status(405).json({ error: "method" });
    return;
  }
  try {
    const header = String(req.get("Authorization") || "");
    const token = header.indexOf("Bearer ") === 0 ? header.slice(7) : "";
    if (!token) {
      res.status(401).json({ error: "auth" });
      return;
    }
    const decoded = await admin.auth().verifyIdToken(token);
    if (!isAdminToken(decoded)) {
      const house = await admin.firestore().doc("negocio/latribu365").get();
      const people = (((house.data() || {}).state || {}).network || {}).people || [];
      const root = people.filter(function (p) { return p && p.id === "admin"; })[0];
      if (!root || String(root.authUid || "") !== String(decoded.uid || "")) {
        res.status(403).json({ error: "admin" });
        return;
      }
    }
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const password = String(body.password || "");
    if (password.length < 6) {
      res.status(400).json({ error: "weak" });
      return;
    }
    const user = await findAccountUser(body);
    const email = String(user.email || "");
    const providers = (user.providerData || []).map(function (row) { return row && row.providerId; });
    const hasPassword = providers.indexOf("password") >= 0;
    if (!hasPassword && email && email.indexOf("@phone.latribu365.app") < 0) {
      res.status(400).json({ error: "gmail" });
      return;
    }
    await admin.auth().updateUser(user.uid, { password: password });
    res.json({ ok: true });
  } catch (err) {
    const code = err && err.code;
    if (code === "auth/user-not-found") {
      res.status(404).json({ error: "missing" });
      return;
    }
    res.status(500).json({ error: "save" });
  }
});
