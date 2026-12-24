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
    var uids = Array.isArray(authUids) ? authUids.map(function (id) { return String(id || ""); }).filter(Boolean) : [];
    if (authUid && uids.indexOf(String(authUid)) < 0) uids.unshift(String(authUid));
    return runTransaction(fs, function (tx) {
      return tx.set(bookRef(personId), {
        authUid: String(authUid || ""),
        authUids: uids,
        personId: String(personId || ""),
        state: JSON.parse(JSON.stringify(state)),
        updatedAt: serverTimestamp(),
      });
    });
  },
  saveNetwork: function (network, personId) {
    return runTransaction(fs, function (tx) {
      return tx.get(ref).then(function (snap) {
        if (!snap.exists()) throw new Error("missing");
        const data = snap.data() || {};
        const state = data.state || {};
        state.network = personId
          ? mergeMemberNetwork(state.network, network, String(personId || ""))
          : JSON.parse(JSON.stringify(network || {}));
        const next = (data.rev || 0) + 1;
        tx.set(ref, {
          rev: next,
          state: state,
          updatedAt: serverTimestamp(),
        });
        return next;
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
          state: JSON.parse(JSON.stringify(state)),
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
