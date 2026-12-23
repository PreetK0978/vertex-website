/* =====================================================================
   VERTEX — Firebase integration (ES module, loaded on demand by app.js)
   • Google sign-in  → verified email (free on the Spark plan)
   • Firestore       → stores each verified lead at leads/{uid} (free quota)
   Firebase JS SDK 13.5.1 from the official gstatic CDN.
   ===================================================================== */
const V = '13.5.1';
const { initializeApp } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
const {
  getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult,
  onAuthStateChanged, signOut
} = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`);
const { getFirestore, doc, setDoc, serverTimestamp } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);

let auth, db;

export function init(config) {
  if (auth) return auth; // safe to call more than once
  const app = initializeApp({ apiKey: config.apiKey, authDomain: config.authDomain, projectId: config.projectId, appId: config.appId });
  auth = getAuth(app);
  auth.useDeviceLanguage();
  db = getFirestore(app);
  return auth;
}

export const currentUser = () => auth.currentUser;
export const onUser = (cb) => onAuthStateChanged(auth, cb);
export const logout = () => signOut(auth);

/** Google sign-in. Popup first; falls back to a full-page redirect if popups are blocked. */
export async function signInGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const res = await signInWithPopup(auth, provider);
    return res.user;
  } catch (err) {
    if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment')) {
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw err;
  }
}
export async function completeRedirect() {
  try { const r = await getRedirectResult(auth); return r ? r.user : null; } catch { return null; }
}

/** Saves the lead. Firestore rules only allow a signed-in user with a verified email to write their own document. */
export async function saveLead(data, meta = {}) {
  const u = auth.currentUser;
  if (!u) throw Object.assign(new Error('Not signed in'), { code: 'vertex/no-user' });
  await u.getIdToken(true); // refresh the email_verified claim before the rules check
  await setDoc(doc(db, 'leads', u.uid), {
    name: data.name,
    phone: data.phone,
    email: u.email,
    emailVerified: !!u.emailVerified,
    city: data.city,
    course: data.course,
    university: data.university,
    source: meta.source || 'Admission gate',
    page: meta.page || '',
    updatedAt: serverTimestamp()
  }, { merge: true });
  return true;
}

/** Friendly messages for common Firebase errors. */
export function explain(err) {
  const c = (err && err.code) || '';
  const map = {
    'auth/popup-closed-by-user': 'The Google window was closed before signing in.',
    'auth/cancelled-popup-request': 'Please finish the Google sign-in window that is already open.',
    'auth/unauthorized-domain': 'This website address is not yet authorised in Firebase (Authentication → Settings → Authorized domains).',
    'auth/network-request-failed': 'Network problem — please check your connection and try again.',
    'auth/too-many-requests': 'Too many attempts. Please wait a few minutes and try again.',
    'permission-denied': 'Your details could not be saved (security rules). Please sign in with Google again.'
  };
  return map[c] || (err && err.message) || 'Something went wrong. Please try again.';
}
