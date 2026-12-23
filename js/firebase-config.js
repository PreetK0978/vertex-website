/* =====================================================================
   FIREBASE CONFIG — paste the values from:
   Firebase console → Project settings → General → Your apps → Web app → SDK setup (Config)
   These values are public identifiers (not secrets); access is protected by
   firestore.rules and the Authorized domains list in Firebase Authentication.

   Free (Spark plan, no card): Google sign-in (verified email) + saving leads to Firestore.
   While apiKey is empty, the login works without verification (development mode).
   ===================================================================== */
window.VERTEX_FIREBASE = {
  apiKey: '',
  authDomain: '',          // e.g. vertex-education.firebaseapp.com
  projectId: '',           // e.g. vertex-education
  appId: ''
};
