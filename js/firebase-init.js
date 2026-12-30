// Proyecto La Tribu 365. No usa el Firebase de CDA Trámites.
// La clave de 4 dígitos abre una sesión anónima.
// Gmail y celular abren la cuenta de cada empresario con contraseña.
// Drive no se usa: aquí solo hay datos.
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth,
  signInAnonymously,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  linkWithPopup,
  linkWithRedirect,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updatePassword,
  updateEmail,
  EmailAuthProvider,
  linkWithCredential,
  sendPasswordResetEmail,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  setPersistence,
  inMemoryPersistence,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  getDocs,
  setDoc,
  collection,
  query,
  where,
  limit,
  runTransaction,
  onSnapshot,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDTn2yzEMYzz680eRmpswqMp98d9kJyZBo",
  authDomain: "latribu365.firebaseapp.com",
  projectId: "latribu365",
  storageBucket: "latribu365.firebasestorage.app",
  messagingSenderId: "229211826251",
  appId: "1:229211826251:web:70866cddac93aa018ac5ce",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const fs = getFirestore(app);
const ref = doc(fs, "negocio", "latribu365");
function bookRef(personId) {
  return doc(fs, "empresarios", String(personId || ""));
}
function recordKey(row) {
  if (!row) return "";
  if (row.id) return "id:" + String(row.id);
  try { return "json:" + JSON.stringify(row); } catch (e) { return ""; }
}
function mergeRecordLists(prevList, nextList) {
  var out = [];
  var seen = {};
  function add(row) {
    var key = recordKey(row);
    if (!row || !key || seen[key]) return;
    seen[key] = true;
    out.push(row);
  }
  (Array.isArray(nextList) ? nextList : []).forEach(add);
  (Array.isArray(prevList) ? prevList : []).forEach(add);
  return out;
}
function mergeCheckins(prev, next) {
  var out = Object.assign({}, prev && typeof prev === "object" ? prev : {});
  Object.keys(next && typeof next === "object" ? next : {}).forEach(function (iso) {
    out[iso] = Object.assign({}, out[iso] || {}, next[iso] || {});
  });
  return out;
}
function mergeLeadGoals(prev, next) {
  var out = {};
  try { out = JSON.parse(JSON.stringify(prev && typeof prev === "object" ? prev : {})); } catch (e) { out = {}; }
  Object.keys(next && typeof next === "object" ? next : {}).forEach(function (planId) {
    var src = next[planId] && typeof next[planId] === "object" ? next[planId] : {};
    var dest = out[planId] && typeof out[planId] === "object" ? out[planId] : {};
    Object.keys(src).forEach(function (key) {
      var value = src[key];
      if (value == null || value === "") return;
      if (value && typeof value === "object" && !Array.isArray(value)) {
        dest[key] = Object.assign({}, dest[key] && typeof dest[key] === "object" ? dest[key] : {}, value);
      } else {
        dest[key] = value;
      }
    });
    out[planId] = dest;
  });
  return out;
}
function mergeBookState(prevState, nextState) {
  var prev = prevState && typeof prevState === "object" ? prevState : {};
  var next = {};
  try { next = JSON.parse(JSON.stringify(nextState && typeof nextState === "object" ? nextState : {})); } catch (e) { next = {}; }
  ["clients", "sales", "purchases", "consumption", "payments", "debts", "sources", "cashMoves", "cashWallets", "incomeOrigins", "products"].forEach(function (key) {
    next[key] = mergeRecordLists(prev[key], next[key]);
  });
  next.checkins = mergeCheckins(prev.checkins, next.checkins);
  next.leadGoals = mergeLeadGoals(prev.leadGoals, next.leadGoals);
  var prevMoves = prev.personal && Array.isArray(prev.personal.movements) ? prev.personal.movements : [];
  var nextMoves = next.personal && Array.isArray(next.personal.movements) ? next.personal.movements : [];
  if (prevMoves.length && !nextMoves.length) next.personal = JSON.parse(JSON.stringify(prev.personal));
  else if (prev.personal || next.personal) {
    next.personal = Object.assign({}, prev.personal || {}, next.personal || {});
    next.personal.movements = mergeRecordLists(prevMoves, nextMoves);
  }
  if (!next.settings || typeof next.settings !== "object") next.settings = prev.settings || {};
  return next;
}
function bookStateContains(expected, saved) {
  var want = expected && typeof expected === "object" ? expected : {};
  var have = saved && typeof saved === "object" ? saved : {};
  var keys = ["sales", "purchases", "payments", "clients", "consumption", "debts"];
  for (var i = 0; i < keys.length; i++) {
    var key = keys[i];
    var savedKeys = {};
    (Array.isArray(have[key]) ? have[key] : []).forEach(function (row) {
      var id = recordKey(row);
      if (id) savedKeys[id] = true;
    });
    var missing = (Array.isArray(want[key]) ? want[key] : []).some(function (row) {
      var id = recordKey(row);
      return id && !savedKeys[id];
    });
    if (missing) return false;
  }
  var wantDays = Object.keys(want.checkins || {});
  for (var d = 0; d < wantDays.length; d++) {
    if (!have.checkins || !have.checkins[wantDays[d]]) return false;
  }
  var wantPlans = Object.keys(want.leadGoals || {});
  for (var p = 0; p < wantPlans.length; p++) {
    if (!have.leadGoals || !have.leadGoals[wantPlans[p]]) return false;
  }
  return true;
}
function personRef(personId) {
  return doc(fs, "red", String(personId || ""));
}
function photoRef(personId) {
  return doc(fs, "redFotos", String(personId || ""));
}
function requestRef(code) {
  return doc(fs, "solicitudes", String(code || ""));
}
function rowToPerson(row) {
  var data = row && row.data ? (row.data() || {}) : {};
  data.id = data.id || (row && row.id) || "";
  return data;
}
function slimPersonDoc(person) {
  var copy = JSON.parse(JSON.stringify(person || {}));
  var photo = String(copy.photo || "");
  delete copy.photo;
  delete copy.checkins;
  copy.id = String(copy.id || "");
  copy.amwayCode = String(copy.amwayCode || copy.invite || "").replace(/\s+/g, "").toUpperCase();
  copy.invite = copy.amwayCode;
  copy.authUid = String(copy.authUid || "");
  copy.authEmail = String(copy.authEmail || "").trim().toLowerCase();
  copy.authPhone = String(copy.authPhone || copy.phone || "");
  copy.authLoginEmail = String(copy.authLoginEmail || "");
  copy.sponsorId = copy.id === "admin" ? "" : String(copy.sponsorId || "admin");
  copy.authUids = Array.isArray(copy.authUids) ? copy.authUids.map(function (id) { return String(id || ""); }).filter(Boolean) : [];
  if (copy.authUid && copy.authUids.indexOf(copy.authUid) < 0) copy.authUids.unshift(copy.authUid);
  copy.authEmails = Array.isArray(copy.authEmails) ? copy.authEmails.map(function (item) { return String(item || "").trim().toLowerCase(); }).filter(Boolean) : [];
  if (copy.authEmail && copy.authEmails.indexOf(copy.authEmail) < 0) copy.authEmails.unshift(copy.authEmail);
  copy.updatedAt = serverTimestamp();
  return { doc: copy, photo: photo };
}
function sharedNetworkState(state) {
  var next = JSON.parse(JSON.stringify(state || {}));
  var net = next.network && typeof next.network === "object" ? next.network : {};
  next.network = {
    rootId: String(net.rootId || ""),
    diamondId: String(net.diamondId || ""),
  };
  return next;
}
function firstPerson(q) {
  return getDocs(q).then(function (snap) {
    var found = null;
    snap.forEach(function (row) {
      if (!found) found = rowToPerson(row);
    });
    return found;
  });
}
function savePersonDoc(person) {
  if (!person || !person.id) return Promise.resolve();
  var pack = slimPersonDoc(person);
  var jobs = [setDoc(personRef(pack.doc.id), pack.doc)];
  if (pack.photo && pack.photo.indexOf("data:image") === 0) {
    jobs.push(setDoc(photoRef(pack.doc.id), { photo: pack.photo, updatedAt: serverTimestamp() }));
  }
  return Promise.all(jobs).then(function () { return pack.doc.id; });
}
function savePeopleDocs(people) {
  var list = Array.isArray(people) ? people.filter(function (p) { return p && p.id; }) : [];
  var jobs = [];
  list.forEach(function (person) { jobs.push(savePersonDoc(person)); });
  return Promise.all(jobs).then(function () { return list.length; });
}
function attachPhotos(people) {
  var list = Array.isArray(people) ? people : [];
  if (!list.length) return Promise.resolve(list);
  if (list.length > 40) return Promise.resolve(list);
  var jobs = list.map(function (person) {
    if (!person || !person.id) return Promise.resolve();
    if (person.photo && String(person.photo).indexOf("data:image") === 0) return Promise.resolve();
    return getDoc(photoRef(person.id)).then(function (snap) {
      if (snap.exists() && snap.data() && snap.data().photo) person.photo = snap.data().photo;
    }).catch(function () {});
  });
  return Promise.all(jobs).then(function () { return list; });
}
function withPersonPhoto(person) {
  if (!person || !person.id) return Promise.resolve(person || null);
  if (person.photo && String(person.photo).indexOf("data:image") === 0) return Promise.resolve(person);
  return getDoc(photoRef(person.id)).then(function (snap) {
    if (snap.exists() && snap.data() && snap.data().photo) person.photo = snap.data().photo;
    return person;
  }).catch(function () { return person; });
}
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });
let recoverVerifier = null;
let recoverConfirm = null;
const recoverUrl = "https://us-central1-latribu365.cloudfunctions.net/recoverPassword";
const adminPassUrl = "https://us-central1-latribu365.cloudfunctions.net/adminSetPassword";
let passAuthReady = null;

function sideAuth() {
  if (passAuthReady) return passAuthReady;
  passAuthReady = Promise.resolve().then(function () {
    var existing = getApps().filter(function (item) { return item && item.name === "n21-pass"; })[0];
    var side = existing || initializeApp(firebaseConfig, "n21-pass");
    var authSide = getAuth(side);
    return setPersistence(authSide, inMemoryPersistence).then(function () {
      return authSide;
    });
  });
  return passAuthReady;
}

function uniqueTexts(list) {
  var out = [];
  (list || []).forEach(function (item) {
    var value = String(item || "").trim();
    if (value && out.indexOf(value) < 0) out.push(value);
  });
  return out;
}

function loginEmailsFor(person) {
  var emails = [];
  function add(value) {
    var email = String(value || "").trim();
    if (email && emails.indexOf(email) < 0) emails.push(email);
  }
  add(person && person.authLoginEmail);
  add(phoneEmail((person && (person.authPhone || person.phone)) || ""));
  var digits = String((person && (person.authLoginEmail || person.authPhone || person.phone)) || "").replace(/\D+/g, "");
  if (digits.indexOf("57") === 0 && digits.length >= 12) add(digits.slice(2) + "@phone.latribu365.app");
  if (digits.length === 10) add("57" + digits + "@phone.latribu365.app");
  return emails;
}

function setPasswordWithCurrent(person, next, currents) {
  var emails = loginEmailsFor(person);
  var list = uniqueTexts(currents).filter(function (item) { return item.length >= 6; });
  function failNeed() {
    var err = new Error("need-current");
    err.code = "need-current";
    return Promise.reject(err);
  }
  function tryOne(emailIndex, passIndex) {
    if (emailIndex >= emails.length) return failNeed();
    if (passIndex >= list.length) return tryOne(emailIndex + 1, 0);
    return sideAuth().then(function (authSide) {
      return signInWithEmailAndPassword(authSide, emails[emailIndex], list[passIndex]).then(function () {
        var same = String(next || "") === String(list[passIndex] || "");
        var job = same ? Promise.resolve() : updatePassword(authSide.currentUser, String(next || ""));
        return job.then(function () {
          return signOut(authSide).catch(function () {});
        }, function (err) {
          return signOut(authSide).catch(function () {}).then(function () { throw err; });
        });
      }, function () {
        return tryOne(emailIndex, passIndex + 1);
      });
    });
  }
  if (!emails.length || !list.length) return failNeed();
  return tryOne(0, 0);
}

function mergeMemberNetwork(remoteNet, localNet, personId) {
  var remote = remoteNet && typeof remoteNet === "object" ? JSON.parse(JSON.stringify(remoteNet)) : { diamondId: "", rootId: "", people: [] };
  if (!Array.isArray(remote.people)) remote.people = [];
  var localPeople = localNet && Array.isArray(localNet.people) ? localNet.people : [];
  var mine = null;
  localPeople.forEach(function (row) { if (row && row.id === personId) mine = row; });
  if (!mine) return remote;
  var found = false;
  remote.people = remote.people.map(function (row) {
    if (!row || row.id !== personId) return row;
    found = true;
    var next = Object.assign({}, row, JSON.parse(JSON.stringify(mine)));
    var remoteAt = Number(row.authPhoneAt) || 0;
    var localAt = Number(mine.authPhoneAt) || 0;
    if (remoteAt > localAt || (remoteAt === 0 && localAt === 0 && row.authPhone)) {
      next.authPhone = row.authPhone || next.authPhone;
      next.phone = row.phone || next.phone;
      next.authLoginEmail = row.authLoginEmail || next.authLoginEmail;
      next.authPhoneAt = row.authPhoneAt || next.authPhoneAt || 0;
    }
    return next;
  });
  if (!found) remote.people.push(JSON.parse(JSON.stringify(mine)));
  if (!remote.diamondId && localNet && localNet.diamondId) remote.diamondId = localNet.diamondId;
  if (!remote.rootId && localNet && localNet.rootId) remote.rootId = localNet.rootId;
  return remote;
}

function currentUser() {
  return auth.currentUser || null;
}

function phoneEmail(phone) {
  var digits = String(phone || "").replace(/\D+/g, "");
  return digits + "@phone.latribu365.app";
}

function leaveAnonymous() {
  if (auth.currentUser && auth.currentUser.isAnonymous) return signOut(auth);
  return Promise.resolve();
}

function isAnonymousUser(user) {
  return !!(user && user.isAnonymous);
}

function googleErrorNeedsRedirect(err) {
  var code = err && err.code;
  return code === "auth/popup-blocked"
    || code === "auth/operation-not-supported-in-this-environment"
    || code === "auth/cancelled-popup-request";
}

const cloud = {
  enabled: true,
  user: null,
  enter: function () {
    if (auth.currentUser) return Promise.resolve(auth.currentUser);
    return signInAnonymously(auth).then(function (cred) { return cred.user; });
  },
  isAnonymous: function () {
    return isAnonymousUser(auth.currentUser);
  },
  signOut: function () {
    return signOut(auth);
  },
  finishRedirect: function () {
    return getRedirectResult(auth).then(function (cred) {
      return cred && cred.user ? cred.user : null;
    }).catch(function () { return null; });
  },
  signInGoogle: function () {
    var user = currentUser();
    var start = user && user.isAnonymous
      ? linkWithPopup(user, googleProvider).catch(function (err) {
        if (err && (err.code === "auth/credential-already-in-use" || err.code === "auth/email-already-in-use")) {
          return signOut(auth).then(function () { return signInWithPopup(auth, googleProvider); });
        }
        if (googleErrorNeedsRedirect(err)) {
          return linkWithRedirect(user, googleProvider);
        }
        throw err;
      })
      : signInWithPopup(auth, googleProvider).catch(function (err) {
        if (googleErrorNeedsRedirect(err)) return signInWithRedirect(auth, googleProvider);
        throw err;
      });
    return start.then(function (cred) {
      return cred && cred.user ? cred.user : auth.currentUser;
    });
  },
  registerPhone: function (phone, password) {
    return leaveAnonymous().then(function () {
      return createUserWithEmailAndPassword(auth, phoneEmail(phone), String(password || ""));
    }).then(function (cred) { return cred.user; });
  },
  signInPhone: function (phone, password, loginEmail) {
    return leaveAnonymous().then(function () {
      return signInWithEmailAndPassword(auth, String(loginEmail || phoneEmail(phone)), String(password || ""));
    }).then(function (cred) { return cred.user; });
  },
  updatePassword: function (next) {
    if (!auth.currentUser || auth.currentUser.isAnonymous) return Promise.reject(new Error("no-user"));
    return updatePassword(auth.currentUser, String(next || ""));
  },
  updatePhoneEmail: function (phone) {
    if (!auth.currentUser || auth.currentUser.isAnonymous) return Promise.reject(new Error("no-user"));
    return updateEmail(auth.currentUser, phoneEmail(phone));
  },
  linkPhonePassword: function (phone, password) {
    if (!auth.currentUser || auth.currentUser.isAnonymous) return Promise.reject(new Error("no-user"));
    var cred = EmailAuthProvider.credential(phoneEmail(phone), String(password || ""));
    return linkWithCredential(auth.currentUser, cred).then(function (linked) {
      return linked && linked.user ? linked.user : auth.currentUser;
    });
  },
  linkGoogle: function () {
    if (!auth.currentUser || auth.currentUser.isAnonymous) return Promise.reject(new Error("no-user"));
    return linkWithPopup(auth.currentUser, googleProvider).catch(function (err) {
      if (googleErrorNeedsRedirect(err)) return linkWithRedirect(auth.currentUser, googleProvider);
      throw err;
    }).then(function (cred) {
      return cred && cred.user ? cred.user : auth.currentUser;
    });
  },
  phoneEmail: function (phone) {
    return phoneEmail(phone);
  },
  sendResetEmail: function (email) {
    return sendPasswordResetEmail(auth, String(email || ""));
  },
  sendPhoneCode: function (phone, boxId) {
    recoverConfirm = null;
    if (recoverVerifier) {
      try { recoverVerifier.clear(); } catch (e) {}
      recoverVerifier = null;
    }
    recoverVerifier = new RecaptchaVerifier(auth, boxId || "recover-captcha", { size: "invisible" });
    return leaveAnonymous().then(function () {
      return signInWithPhoneNumber(auth, String(phone || ""), recoverVerifier);
    }).then(function (confirm) {
      recoverConfirm = confirm;
      return true;
    });
  },
  confirmPhoneCode: function (code) {
    if (!recoverConfirm) return Promise.reject(new Error("no-code"));
    return recoverConfirm.confirm(String(code || "")).then(function (cred) {
      return cred && cred.user ? cred.user : auth.currentUser;
    });
  },
  recoverPassword: function (phone) {
    if (!auth.currentUser) return Promise.reject(new Error("no-user"));
    return auth.currentUser.getIdToken().then(function (token) {
      return fetch(recoverUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({ phone: String(phone || "") }),
      });
    }).then(function (res) {
      return res.text().then(function (text) {
        var body = null;
        try { body = text ? JSON.parse(text) : null; } catch (e) { body = null; }
        if (!res.ok || !body || !body.password) {
          const err = new Error((body && body.error) || (res.status === 404 ? "offline" : "recover"));
          err.code = (body && body.error) || (res.status === 404 ? "offline" : "recover");
          throw err;
        }
        return body;
      });
    });
  },
  createResetPhoneLogin: function (password) {
    var next = String(password || "");
    if (next.length < 6) {
      var weak = new Error("weak");
      weak.code = "weak";
      return Promise.reject(weak);
    }
    function attempt(left) {
      var email = "reset" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36) + "@phone.latribu365.app";
      return sideAuth().then(function (authSide) {
        return createUserWithEmailAndPassword(authSide, email, next).then(function (cred) {
          var uid = cred && cred.user ? cred.user.uid : "";
          return signOut(authSide).catch(function () {}).then(function () {
            return { uid: uid, email: email };
          });
        }, function (err) {
          return signOut(authSide).catch(function () {}).then(function () {
            if (left > 0 && err && err.code === "auth/email-already-in-use") return attempt(left - 1);
            throw err;
          });
        });
      });
    }
    return attempt(4);
  },
  adminLinkBook: function (personId, authUid, authUids) {
    var id = String(personId || "");
    var uids = Array.isArray(authUids) ? authUids.map(function (item) { return String(item || ""); }).filter(Boolean) : [];
    if (authUid && uids.indexOf(String(authUid)) < 0) uids.unshift(String(authUid));
    return getDoc(bookRef(id)).then(function (snap) {
      if (!snap.exists()) return null;
      var data = snap.data() || {};
      return setDoc(bookRef(id), {
        authUid: String(data.authUid || authUid || ""),
        authUids: uids,
        personId: id,
        state: data.state || {},
        updatedAt: serverTimestamp(),
      });
    });
  },
  adminSetPassword: function (person, password, currents) {
    if (!auth.currentUser || auth.currentUser.isAnonymous) return Promise.reject(new Error("no-user"));
    var next = String(password || "");
    return auth.currentUser.getIdToken().then(function (token) {
      return fetch(adminPassUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          personId: String((person && person.id) || ""),
          uid: String((person && person.authUid) || ""),
          phone: String((person && (person.authPhone || person.phone)) || ""),
          password: next,
        }),
      });
    }).then(function (res) {
      return res.text().then(function (text) {
        var body = null;
        try { body = text ? JSON.parse(text) : null; } catch (e) { body = null; }
        if (!res.ok || !body || !body.ok) {
          const err = new Error((body && body.error) || "offline");
          err.code = (body && body.error) || "offline";
          throw err;
        }
        return body;
      });
    }).catch(function (err) {
      var code = err && err.code;
      if (code === "gmail" || code === "missing" || code === "weak" || code === "admin" || code === "auth") throw err;
      return setPasswordWithCurrent(person, next, currents);
    });
  },
  loadAdminCuentas: function () {
    return getDocs(collection(fs, "adminCuentas")).then(function (snap) {
      var out = {};
      snap.forEach(function (row) { out[row.id] = row.data() || {}; });
      return out;
    });
  },
  saveAdminCuenta: function (personId, data) {
    return setDoc(doc(fs, "adminCuentas", String(personId || "")), {
      usuario: String((data && data.usuario) || ""),
      password: String((data && data.password) || ""),
      updatedAt: serverTimestamp(),
    });
  },
  loadLoginSecrets: function () {
    return getDocs(collection(fs, "loginSecrets")).then(function (snap) {
      var out = {};
      snap.forEach(function (row) { out[row.id] = row.data() || {}; });
      return out;
    });
  },
  saveLoginSecret: function (uid, data) {
    var id = String(uid || "");
    var password = String((data && data.password) || "");
    if (!id || password.length < 6) return Promise.resolve();
    return setDoc(doc(fs, "loginSecrets", id), {
      password: password,
      personId: String((data && data.personId) || ""),
      email: String((data && data.email) || ""),
      updatedAt: serverTimestamp(),
    });
  },
  loadBook: function (personId) {
    return getDoc(bookRef(personId)).then(function (snap) {
      if (!snap.exists()) return null;
      return snap.data() || null;
    });
  },
  saveBook: function (personId, authUid, state, authUids) {
    var id = String(personId || "");
    var uid = String(authUid || "");
    if (!id || !uid) return Promise.reject(new Error("book-auth"));
    var uids = Array.isArray(authUids) ? authUids.map(function (item) { return String(item || ""); }).filter(Boolean) : [];
    if (uids.indexOf(uid) < 0) uids.unshift(uid);
    var incoming = JSON.parse(JSON.stringify(state || {}));
    return getDoc(bookRef(id)).then(function (snap) {
      var prev = snap.exists() ? (snap.data() || {}) : {};
      var prevUids = Array.isArray(prev.authUids) ? prev.authUids.map(function (item) { return String(item || ""); }).filter(Boolean) : [];
      prevUids.forEach(function (item) { if (uids.indexOf(item) < 0) uids.push(item); });
      if (prev.authUid && uids.indexOf(String(prev.authUid)) < 0) uids.unshift(String(prev.authUid));
      var payloadState = mergeBookState(prev.state, incoming);
      return setDoc(bookRef(id), {
        authUid: String(prev.authUid || uid),
        authUids: uids,
        personId: id,
        state: payloadState,
        updatedAt: serverTimestamp(),
      }).then(function () {
        return getDoc(bookRef(id));
      }).then(function (saved) {
        var row = saved.exists() ? (saved.data() || {}) : {};
        if (!bookStateContains(payloadState, row.state)) throw new Error("book-verify");
        return row;
      });
    });
  },
  replaceBook: function (personId, authUid, state, authUids) {
    var id = String(personId || "");
    var uid = String(authUid || "");
    if (!id || !uid) return Promise.reject(new Error("book-auth"));
    var uids = Array.isArray(authUids) ? authUids.map(function (item) { return String(item || ""); }).filter(Boolean) : [];
    if (uids.indexOf(uid) < 0) uids.unshift(uid);
    var incoming = JSON.parse(JSON.stringify(state || {}));
    return getDoc(bookRef(id)).then(function (snap) {
      var prev = snap.exists() ? (snap.data() || {}) : {};
      var prevUids = Array.isArray(prev.authUids) ? prev.authUids.map(function (item) { return String(item || ""); }).filter(Boolean) : [];
      prevUids.forEach(function (item) { if (uids.indexOf(item) < 0) uids.push(item); });
      if (prev.authUid && uids.indexOf(String(prev.authUid)) < 0) uids.unshift(String(prev.authUid));
      return setDoc(bookRef(id), {
        authUid: String(prev.authUid || uid),
        authUids: uids,
        personId: id,
        state: incoming,
        updatedAt: serverTimestamp(),
      }).then(function () {
        return getDoc(bookRef(id));
      }).then(function (saved) {
        var row = saved.exists() ? (saved.data() || {}) : {};
        var savedSales = ((row.state && row.state.sales) || []).length;
        var wantSales = (incoming.sales || []).length;
        var savedBuys = ((row.state && row.state.purchases) || []).length;
        var wantBuys = (incoming.purchases || []).length;
        if (!bookStateContains(incoming, row.state) || savedSales !== wantSales || savedBuys !== wantBuys) throw new Error("book-verify");
        return row;
      });
    });
  },
  adminReplaceBook: function (personId, state) {
    var id = String(personId || "");
    if (!id || id === "admin") return Promise.reject(new Error("book-admin"));
    var incoming = JSON.parse(JSON.stringify(state || {}));
    return getDoc(bookRef(id)).then(function (snap) {
      if (!snap.exists()) return Promise.reject(new Error("missing-book"));
      var prev = snap.data() || {};
      return setDoc(bookRef(id), {
        authUid: String(prev.authUid || ""),
        authUids: Array.isArray(prev.authUids) ? prev.authUids : [],
        personId: id,
        state: incoming,
        updatedAt: serverTimestamp(),
      }).then(function () {
        return getDoc(bookRef(id));
      }).then(function (saved) {
        var row = saved.exists() ? (saved.data() || {}) : {};
        var savedSales = ((row.state && row.state.sales) || []).length;
        var savedBuys = ((row.state && row.state.purchases) || []).length;
        if (savedSales !== (incoming.sales || []).length || savedBuys !== (incoming.purchases || []).length) throw new Error("book-verify");
        return row;
      });
    });
  },
  savePerson: function (person) {
    return savePersonDoc(person);
  },
  savePeople: function (people) {
    return savePeopleDocs(people);
  },
  loadPerson: function (personId) {
    return getDoc(personRef(personId)).then(function (snap) {
      if (!snap.exists()) return null;
      var person = rowToPerson(snap);
      return getDoc(photoRef(person.id)).then(function (photoSnap) {
        if (photoSnap.exists() && photoSnap.data() && photoSnap.data().photo) person.photo = photoSnap.data().photo;
        return person;
      }).catch(function () { return person; });
    });
  },
  loadRedPeople: function () {
    return getDocs(collection(fs, "red")).then(function (snap) {
      var people = [];
      snap.forEach(function (row) { people.push(rowToPerson(row)); });
      return attachPhotos(people);
    });
  },
  loadRedScope: function (personId) {
    var id = String(personId || "");
    var have = {};
    var people = [];
    function add(person) {
      if (!person || !person.id || have[person.id]) return;
      have[person.id] = true;
      people.push(person);
    }
    function loadOne(pid) {
      return getDoc(personRef(pid)).then(function (snap) {
        return snap.exists() ? rowToPerson(snap) : null;
      });
    }
    function walkUp(person) {
      add(person);
      if (!person || !person.sponsorId || have[person.sponsorId]) return Promise.resolve();
      return loadOne(person.sponsorId).then(function (up) {
        if (!up) return;
        return walkUp(up);
      });
    }
    function walkDown(pid) {
      return getDocs(query(collection(fs, "red"), where("sponsorId", "==", String(pid || "")))).then(function (snap) {
        var kids = [];
        snap.forEach(function (row) { kids.push(rowToPerson(row)); });
        var chain = Promise.resolve();
        kids.forEach(function (kid) {
          chain = chain.then(function () {
            add(kid);
            return walkDown(kid.id);
          });
        });
        return chain;
      });
    }
    if (!id) return Promise.resolve([]);
    return loadOne(id).then(function (me) {
      if (!me) return [];
      return walkUp(me).then(function () { return walkDown(id); }).then(function () {
        return attachPhotos(people);
      });
    });
  },
  findPersonByCode: function (code) {
    var want = String(code || "").replace(/\s+/g, "").toUpperCase();
    if (!want) return Promise.resolve(null);
    return firstPerson(query(collection(fs, "red"), where("amwayCode", "==", want), limit(1))).then(function (found) {
      if (found) return withPersonPhoto(found);
      return firstPerson(query(collection(fs, "red"), where("invite", "==", want), limit(1))).then(withPersonPhoto);
    });
  },
  findPersonByUid: function (uid) {
    var want = String(uid || "");
    if (!want) return Promise.resolve(null);
    return firstPerson(query(collection(fs, "red"), where("authUids", "array-contains", want), limit(1))).then(function (found) {
      if (found) return withPersonPhoto(found);
      return firstPerson(query(collection(fs, "red"), where("authUid", "==", want), limit(1))).then(withPersonPhoto);
    });
  },
  findPersonByEmail: function (email) {
    var want = String(email || "").trim().toLowerCase();
    if (!want) return Promise.resolve(null);
    return firstPerson(query(collection(fs, "red"), where("authEmails", "array-contains", want), limit(1))).then(function (found) {
      if (found) return withPersonPhoto(found);
      return firstPerson(query(collection(fs, "red"), where("authEmail", "==", want), limit(1))).then(withPersonPhoto);
    });
  },
  findPersonByPhone: function (phone) {
    var raw = String(phone || "").trim();
    var digits = raw.replace(/\D+/g, "");
    var wants = [];
    function add(value) {
      var item = String(value || "").trim();
      if (item && wants.indexOf(item) < 0) wants.push(item);
    }
    add(raw);
    add(digits);
    if (digits.indexOf("57") === 0 && digits.length >= 12) add("+" + digits);
    if (digits.length === 10) add("+57" + digits);
    function next(index, field) {
      if (index >= wants.length) {
        if (field === "authPhone") return next(0, "phone");
        return Promise.resolve(null);
      }
      return firstPerson(query(collection(fs, "red"), where(field, "==", wants[index]), limit(1))).then(function (found) {
        return found ? withPersonPhoto(found) : next(index + 1, field);
      });
    }
    if (!wants.length) return Promise.resolve(null);
    return next(0, "authPhone");
  },
  saveSolicitud: function (row) {
    var code = String((row && row.amwayCode) || "").replace(/\s+/g, "").toUpperCase();
    if (!code) return Promise.reject(new Error("code"));
    return setDoc(requestRef(code), {
      amwayCode: code,
      sponsorCode: String((row && row.sponsorCode) || "").replace(/\s+/g, "").toUpperCase(),
      name: String((row && row.name) || ""),
      phone: String((row && row.phone) || ""),
      status: String((row && row.status) || "pending"),
      personId: String((row && row.personId) || ""),
      sponsorId: String((row && row.sponsorId) || ""),
      note: String((row && row.note) || ""),
      updatedAt: serverTimestamp(),
    });
  },
  loadSolicitud: function (code) {
    var want = String(code || "").replace(/\s+/g, "").toUpperCase();
    if (!want) return Promise.resolve(null);
    return getDoc(requestRef(want)).then(function (snap) {
      if (!snap.exists()) return null;
      var data = snap.data() || {};
      data.id = snap.id;
      data.amwayCode = data.amwayCode || snap.id;
      return data;
    });
  },
  loadSolicitudes: function () {
    return getDocs(collection(fs, "solicitudes")).then(function (snap) {
      var rows = [];
      snap.forEach(function (row) {
        var data = row.data() || {};
        data.id = row.id;
        data.amwayCode = data.amwayCode || row.id;
        rows.push(data);
      });
      return rows;
    });
  },
  listenSolicitudes: function (cb) {
    return onSnapshot(collection(fs, "solicitudes"), function (snap) {
      var rows = [];
      snap.forEach(function (row) {
        var data = row.data() || {};
        data.id = row.id;
        data.amwayCode = data.amwayCode || row.id;
        rows.push(data);
      });
      cb(rows);
    });
  },
  stripEmbeddedNetwork: function () {
    return runTransaction(fs, function (tx) {
      return tx.get(ref).then(function (snap) {
        if (!snap.exists()) return 0;
        const data = snap.data() || {};
        const state = data.state || {};
        const people = state.network && Array.isArray(state.network.people) ? state.network.people : [];
        if (!people.length) return data.rev || 0;
        const next = (data.rev || 0) + 1;
        tx.set(ref, {
          rev: next,
          state: sharedNetworkState(state),
          updatedAt: serverTimestamp(),
        });
        return next;
      });
    });
  },
  saveNetwork: function (network, personId) {
    var people = network && Array.isArray(network.people) ? network.people : [];
    if (personId) {
      var mine = null;
      people.forEach(function (row) { if (row && row.id === personId) mine = row; });
      return savePersonDoc(mine).then(function () {
        return getDoc(ref).then(function (snap) {
          return snap.exists() ? ((snap.data() || {}).rev || 0) : 0;
        });
      });
    }
    return savePeopleDocs(people).then(function () {
      return getDoc(ref).then(function (snap) {
        return snap.exists() ? ((snap.data() || {}).rev || 0) : 0;
      });
    });
  },
  load: function () {
    return getDoc(ref).then(function (snap) {
      if (!snap.exists()) return null;
      const data = snap.data() || {};
      return { rev: data.rev || 0, state: data.state || null };
    });
  },
  save: function (rev, state) {
    return runTransaction(fs, function (tx) {
      return tx.get(ref).then(function (snap) {
        const current = snap.exists() ? (snap.data().rev || 0) : 0;
        if (snap.exists() && rev !== current) {
          const err = new Error("conflict");
          err.remote = snap.data();
          throw err;
        }
        const next = current + 1;
        tx.set(ref, {
          rev: next,
          state: sharedNetworkState(state),
          updatedAt: serverTimestamp(),
        });
        return next;
      });
    });
  },
  listen: function (cb) {
    return onSnapshot(ref, function (snap) {
      if (!snap.exists()) return;
      const data = snap.data() || {};
      cb({ rev: data.rev || 0, state: data.state || null });
    });
  },
};

window.AvanzaCloud = cloud;
let announced = false;
onAuthStateChanged(auth, function (user) {
  cloud.user = user || null;
  if (!announced) {
    announced = true;
    window.dispatchEvent(new Event("avanza-cloud-ready"));
    return;
  }
  window.dispatchEvent(new CustomEvent("avanza-auth", { detail: cloud.user }));
});
