/**
 * tests/setup.js — Global mocks for dashboard.js tests
 *
 * dashboard.js is a classic (non-module) script. It cannot use `export`.
 * This setup file:
 *   1. Sets up all global mocks that dashboard.js depends on
 *   2. Loads dashboard.js source via readFileSync and evals it into the
 *      jsdom global scope so window._dashboardTestHelpers is populated
 */

import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ─── Firebase Auth mock ───────────────────────────────────────────────────────

globalThis.window = globalThis.window || globalThis;

globalThis.window.FB = {
  onAuthStateChanged: (_cb) => {},
  signOut: async () => {},
  dbGet: async (_path) => ({
    exists: () => false,
    val: () => null,
  }),
  dbSet: async (_path, _data) => {},
  dbUpdate: async (_path, _data) => {},
  dbOnValue: (_path, _cb) => {},
};

// ─── main.js globals ─────────────────────────────────────────────────────────

globalThis.getCurrentUser = () => ({
  uid: 'test-uid',
  email: 'test@test.com',
  name: 'Test User',
  avatar: 'TU',
  plan: 'free',
  credits: 100,
});

globalThis.setStorage      = (_key, _value) => {};
globalThis.showToast       = (_message, _type) => {};
globalThis.formatDate      = (_isoString) => '01 Jan 2024';
globalThis.formatDuration  = (_seconds) => '0:30';
globalThis.openModal       = (_modalId) => {};
globalThis.closeModal      = (_modalId) => {};
globalThis.isLoggedIn      = () => true;

// ─── Load dashboard.js into jsdom global scope ────────────────────────────────
// dashboard.js is a classic script — eval it so its functions run in this
// jsdom environment and window._dashboardTestHelpers gets populated.

const dashboardSrc = readFileSync(
  resolve(__dirname, '..', 'js', 'dashboard.js'),
  'utf-8'
);

// Wrap in an IIFE to avoid top-level `const`/`let` conflicts on re-eval,
// but expose _dashboardTestHelpers on window as the script itself does.
// We suppress the DOMContentLoaded listener by stubbing addEventListener.
const origAddEventListener = globalThis.document?.addEventListener?.bind(globalThis.document);
if (globalThis.document) {
  globalThis.document.addEventListener = (type, handler, ...rest) => {
    // Skip DOMContentLoaded — we don't want the full init to run in tests
    if (type === 'DOMContentLoaded') return;
    if (origAddEventListener) origAddEventListener(type, handler, ...rest);
  };
}

// eslint-disable-next-line no-eval
eval(dashboardSrc);

// Restore addEventListener
if (globalThis.document && origAddEventListener) {
  globalThis.document.addEventListener = origAddEventListener;
}
