// Proyecto La Tribu 365. No usa el Firebase de CDA Trámites.
// La clave de 4 dígitos abre una sesión anónima.
// Gmail y celular abren la cuenta de cada empresario.
// Drive no se usa: aquí solo hay datos.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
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
  RecaptchaVerifier,
  signInWithPhoneNumber,
  linkWithPhoneNumber,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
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
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

let phoneConfirm = null;
let phoneVerifier = null;

function currentUser() {
  return auth.currentUser || null;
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
    phoneConfirm = null;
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
  preparePhone: function (buttonId) {
    if (phoneVerifier) {
      try { phoneVerifier.clear(); } catch (e) {}
      phoneVerifier = null;
    }
    phoneVerifier = new RecaptchaVerifier(auth, buttonId, { size: "invisible" });
    return phoneVerifier.render();
  },
  sendPhoneCode: function (phone) {
    var user = currentUser();
    var send = user && user.isAnonymous
      ? linkWithPhoneNumber(user, phone, phoneVerifier)
      : signInWithPhoneNumber(auth, phone, phoneVerifier);
    return send.then(function (result) {
      phoneConfirm = result;
      return true;
    }).catch(function (err) {
      if (err && err.code === "auth/credential-already-in-use" && user && user.isAnonymous) {
        return signOut(auth).then(function () {
          return signInWithPhoneNumber(auth, phone, phoneVerifier);
        }).then(function (result) {
          phoneConfirm = result;
          return true;
        });
      }
      throw err;
    });
  },
  confirmPhoneCode: function (code) {
    if (!phoneConfirm) return Promise.reject(new Error("missing-phone"));
    return phoneConfirm.confirm(String(code || "")).then(function (cred) {
      phoneConfirm = null;
      return cred.user;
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
