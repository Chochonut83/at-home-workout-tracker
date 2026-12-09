// Data layer. Uses Firebase (Auth + Firestore) when configured, otherwise a
// browser-only preview store so the app can be tried before setup.
//
// Firestore layout (all private to the signed-in user):
//   users/{uid}                    { settings: {...} }
//   users/{uid}/sessions/{id}      finished workouts
//   users/{uid}/scheduled/{id}     planned workouts
//   users/{uid}/weights/{exercise} { last, history: [{date, weight}] }  (pounds)
//   users/{uid}/customWorkouts/{id} { name, group, exercises: [ids] }

import { initializeApp } from 'firebase/app';
import {
  getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithRedirect,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail,
  updateProfile, signOut as fbSignOut,
} from 'firebase/auth';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  collection, doc, onSnapshot, addDoc, setDoc, updateDoc, deleteDoc, serverTimestamp,
} from 'firebase/firestore';
import { firebaseConfig, isFirebaseConfigured } from '../firebaseConfig';

export const DEFAULT_SETTINGS = {
  planStart: null,
  sound: true,
  vibrate: true,
  restTarget: 60,
  unit: 'lb',
};

const HISTORY_LIMIT = 30;

function mergeWeightHistory(current, weight, date) {
  const history = (current?.history || []).filter((h) => h.date !== date);
  history.push({ date, weight });
  history.sort((a, b) => (a.date < b.date ? -1 : 1));
  return { last: weight, updated: date, history: history.slice(-HISTORY_LIMIT) };
}

// ---------------------------------------------------------------- Firebase
function firebaseStore() {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  });
  const userDoc = (uid) => doc(db, 'users', uid);
  const sub = (uid, name) => collection(db, 'users', uid, name);

  return {
    mode: 'firebase',
    onAuth: (cb) => onAuthStateChanged(auth, cb),
    async signInGoogle() {
      const provider = new GoogleAuthProvider();
      try {
        await signInWithPopup(auth, provider);
      } catch (e) {
        if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') {
          await signInWithRedirect(auth, provider);
        } else throw e;
      }
    },
    signInEmail: (email, pw) => signInWithEmailAndPassword(auth, email, pw),
    async signUpEmail(email, pw, name) {
      const cred = await createUserWithEmailAndPassword(auth, email, pw);
      if (name) await updateProfile(cred.user, { displayName: name });
      return cred;
    },
    resetPassword: (email) => sendPasswordResetEmail(auth, email),
    signOut: () => fbSignOut(auth),

    subscribe(uid, onData) {
      const state = { sessions: [], scheduled: [], weights: {}, customWorkouts: [], settings: DEFAULT_SETTINGS, loaded: 0 };
      const push = () => onData({ ...state, ready: state.loaded >= 5 });
      const seen = new Set();
      const mark = (k) => { if (!seen.has(k)) { seen.add(k); state.loaded += 1; } };
      const unsubs = [
        onSnapshot(userDoc(uid), (s) => {
          state.settings = { ...DEFAULT_SETTINGS, ...(s.data()?.settings || {}) };
          mark('u'); push();
        }),
        onSnapshot(sub(uid, 'sessions'), (s) => {
          state.sessions = s.docs.map((d) => ({ id: d.id, ...d.data() }));
          mark('s'); push();
        }),
        onSnapshot(sub(uid, 'scheduled'), (s) => {
          state.scheduled = s.docs.map((d) => ({ id: d.id, ...d.data() }));
          mark('c'); push();
        }),
        onSnapshot(sub(uid, 'weights'), (s) => {
          const w = {};
          s.docs.forEach((d) => { w[d.id] = d.data(); });
          state.weights = w;
          mark('w'); push();
        }),
        onSnapshot(sub(uid, 'customWorkouts'), (s) => {
          state.customWorkouts = s.docs.map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
          mark('x'); push();
        }),
      ];
      return () => unsubs.forEach((u) => u());
    },

    async addSession(uid, session) {
      const ref = await addDoc(sub(uid, 'sessions'), { ...session, createdAt: serverTimestamp() });
      return ref.id;
    },
    deleteSession: (uid, id) => deleteDoc(doc(db, 'users', uid, 'sessions', id)),

    async saveWeights(uid, updates, date, currentWeights) {
      await Promise.all(Object.entries(updates).map(([ex, weight]) =>
        setDoc(doc(db, 'users', uid, 'weights', ex), mergeWeightHistory(currentWeights[ex], weight, date))));
    },
    removeWeight: (uid, ex) => deleteDoc(doc(db, 'users', uid, 'weights', ex)),

    addScheduled: (uid, item) => addDoc(sub(uid, 'scheduled'), item),
    updateScheduled: (uid, id, patch) => updateDoc(doc(db, 'users', uid, 'scheduled', id), patch),
    deleteScheduled: (uid, id) => deleteDoc(doc(db, 'users', uid, 'scheduled', id)),

    saveSettings: (uid, settings) => setDoc(userDoc(uid), { settings }, { merge: true }),

    addCustomWorkout(uid, w) {
      // Return the new id right away; Firestore saves it locally first, even offline.
      const ref = doc(sub(uid, 'customWorkouts'));
      setDoc(ref, { ...w, createdAt: serverTimestamp() }).catch((e) => console.error(e));
      return ref.id;
    },
    updateCustomWorkout(uid, id, w) {
      updateDoc(doc(db, 'users', uid, 'customWorkouts', id), w).catch((e) => console.error(e));
    },
    deleteCustomWorkout(uid, id) {
      deleteDoc(doc(db, 'users', uid, 'customWorkouts', id)).catch((e) => console.error(e));
    },
  };
}

// ---------------------------------------------------------------- Preview
function localStore() {
  const KEY = 'hwt-preview-data';
  const USER_KEY = 'hwt-preview-user';
  const listeners = new Set();
  const authListeners = new Set();

  const read = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch { return {}; }
  };
  const write = (data) => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage full or blocked */ }
    const snap = shape(data);
    listeners.forEach((l) => l(snap));
  };
  const shape = (d) => ({
    sessions: d.sessions || [],
    scheduled: d.scheduled || [],
    weights: d.weights || {},
    customWorkouts: [...(d.customWorkouts || [])].sort((a, b) => (a.name || '').localeCompare(b.name || '')),
    settings: { ...DEFAULT_SETTINGS, ...(d.settings || {}) },
    ready: true,
  });
  const id = () => Math.random().toString(36).slice(2, 10);
  const getUser = () => {
    try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
  };
  const setUser = (u) => {
    try {
      if (u) localStorage.setItem(USER_KEY, JSON.stringify(u)); else localStorage.removeItem(USER_KEY);
    } catch { /* ignore */ }
    authListeners.forEach((l) => l(u));
  };
  const fakeLogin = (name) => setUser({ uid: 'preview', displayName: name || 'Preview', email: null });

  return {
    mode: 'preview',
    onAuth(cb) {
      authListeners.add(cb);
      setTimeout(() => cb(getUser()), 0);
      return () => authListeners.delete(cb);
    },
    signInGoogle: async () => fakeLogin(),
    signInEmail: async () => fakeLogin(),
    signUpEmail: async (e, p, name) => fakeLogin(name),
    resetPassword: async () => {},
    signOut: async () => setUser(null),

    subscribe(uid, onData) {
      listeners.add(onData);
      setTimeout(() => onData(shape(read())), 0);
      return () => listeners.delete(onData);
    },
    async addSession(uid, session) {
      const d = read();
      const s = { id: id(), ...session };
      d.sessions = [...(d.sessions || []), s];
      write(d);
      return s.id;
    },
    async deleteSession(uid, sid) {
      const d = read();
      d.sessions = (d.sessions || []).filter((s) => s.id !== sid);
      write(d);
    },
    async saveWeights(uid, updates, date) {
      const d = read();
      d.weights = d.weights || {};
      Object.entries(updates).forEach(([ex, w]) => { d.weights[ex] = mergeWeightHistory(d.weights[ex], w, date); });
      write(d);
    },
    async removeWeight(uid, ex) {
      const d = read();
      if (d.weights) delete d.weights[ex];
      write(d);
    },
    async addScheduled(uid, item) {
      const d = read();
      d.scheduled = [...(d.scheduled || []), { id: id(), ...item }];
      write(d);
    },
    async updateScheduled(uid, sid, patch) {
      const d = read();
      d.scheduled = (d.scheduled || []).map((s) => (s.id === sid ? { ...s, ...patch } : s));
      write(d);
    },
    async deleteScheduled(uid, sid) {
      const d = read();
      d.scheduled = (d.scheduled || []).filter((s) => s.id !== sid);
      write(d);
    },
    async saveSettings(uid, settings) {
      const d = read();
      d.settings = { ...(d.settings || {}), ...settings };
      write(d);
    },
    async addCustomWorkout(uid, w) {
      const d = read();
      const nid = `c${id()}`;
      d.customWorkouts = [...(d.customWorkouts || []), { id: nid, ...w }];
      write(d);
      return nid;
    },
    async updateCustomWorkout(uid, wid, w) {
      const d = read();
      d.customWorkouts = (d.customWorkouts || []).map((x) => (x.id === wid ? { ...x, ...w } : x));
      write(d);
    },
    async deleteCustomWorkout(uid, wid) {
      const d = read();
      d.customWorkouts = (d.customWorkouts || []).filter((x) => x.id !== wid);
      write(d);
    },
  };
}

export const store = isFirebaseConfigured ? firebaseStore() : localStore();
