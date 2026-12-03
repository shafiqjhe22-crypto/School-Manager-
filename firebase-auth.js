import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut, getIdTokenResult } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

window.JMPFirebase = {
  async adminLogin(email, password) {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const token = await getIdTokenResult(credential.user, true);
    const isAdmin = token.claims.role === "admin";
    if (!isAdmin) {
      await signOut(auth);
      return { user: null, isAdmin: false };
    }
    return { user: credential.user, isAdmin: true, claims: token.claims };
  },
  signOut() { return signOut(auth); }
};
