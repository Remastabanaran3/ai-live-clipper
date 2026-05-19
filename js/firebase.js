/**
 * firebase.js — Firebase initialization using the compat (v8-style) SDK
 * Loaded as a classic <script> tag so window.FB is available synchronously
 * to auth.js and dashboard.js.
 *
 * The compat SDK is loaded via CDN <script> tags in each HTML page BEFORE
 * this file, so firebase.app(), firebase.auth(), etc. are already available.
 */

(function () {
  const firebaseConfig = {
    apiKey:            'AIzaSyC_DeYr_TxPpy9GqkrVjVHdJu0T2fPMbXo',
    authDomain:        'profil-web.firebaseapp.com',
    projectId:         'profil-web',
    storageBucket:     'profil-web.firebasestorage.app',
    messagingSenderId: '70234861424',
    appId:             '1:70234861424:web:d3e43e16ac29d849d4a9b5',
    databaseURL:       'https://profil-web-default-rtdb.asia-southeast1.firebasedatabase.app',
  };

  // Initialize (guard against double-init)
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }

  const auth = firebase.auth();
  const db   = firebase.database();

  // ── Expose a clean API on window.FB ──────────────────────────────────────

  window.FB = {
    auth,
    db,

    // Auth
    createUserWithEmailAndPassword: (email, pw) =>
      auth.createUserWithEmailAndPassword(email, pw),

    signInWithEmailAndPassword: (email, pw) =>
      auth.signInWithEmailAndPassword(email, pw),

    signInWithPopup: () =>
      auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()),

    signOut: () => auth.signOut(),

    updateProfile: (user, data) => user.updateProfile(data),

    onAuthStateChanged: (cb) => auth.onAuthStateChanged(cb),

    // Realtime Database
    dbRef:    (path)       => db.ref(path),
    dbSet:    (path, data) => db.ref(path).set(data),
    dbGet:    (path)       => db.ref(path).once('value'),
    dbUpdate: (path, data) => db.ref(path).update(data),
    dbPush:   (path, data) => db.ref(path).push(data),
    dbOnValue:(path, cb)   => db.ref(path).on('value', cb),

    serverTimestamp: firebase.database.ServerValue.TIMESTAMP,
  };

  console.log('[Firebase] Initialized ✓ (compat SDK)');
})();
