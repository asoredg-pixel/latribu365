// Proyecto La Tribu 365. No usa el Firebase de CDA Trámites.
// El inicio es correo y contraseña. Drive no se usa: aquí solo hay datos.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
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

const ALLOWED = ["asoredg@gmail.com"];
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const fs = getFirestore(app);
const ref = doc(fs, "negocio", "latribu365");

function allowedEmail(email) {
  return ALLOWED.indexOf(String(email || "").trim().toLowerCase()) >= 0;
}

const cloud = {
  enabled: true,
  user: null,
  allowedEmail: allowedEmail,
  signUp: function (email, password) {
    return createUserWithEmailAndPassword(auth, email, password);
  },
  signIn: function (email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  },
  signOut: function () {
    return signOut(auth);
  },
  reset: function (email) {
    return sendPasswordResetEmail(auth, email);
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
