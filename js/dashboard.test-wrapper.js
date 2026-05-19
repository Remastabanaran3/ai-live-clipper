/**
 * dashboard.test-wrapper.js
 *
 * ES module wrapper used ONLY by Vitest tests.
 * dashboard.js is a classic (non-module) script — it cannot use `export`.
 * This wrapper loads dashboard.js via a dynamic script tag in jsdom,
 * then re-exports the test helpers that dashboard.js exposes on
 * window._dashboardTestHelpers.
 *
 * Usage in test files:
 *   import { renderClips, openClipDetail, setClips } from '../js/dashboard.test-wrapper.js';
 */

// dashboard.js sets window._dashboardTestHelpers synchronously at the bottom.
// In Vitest/jsdom we can import it directly because jsdom supports classic scripts
// when we use readFileSync + eval, or we can just re-export the globals after
// the setup file has loaded dashboard.js.

// The setup.js file (tests/setup.js) is responsible for loading dashboard.js
// into the jsdom environment. After that, window._dashboardTestHelpers is set.

export function renderClips(clips) {
  return window._dashboardTestHelpers.renderClips(clips);
}

export function openClipDetail(clipId) {
  return window._dashboardTestHelpers.openClipDetail(clipId);
}

export function setClips(arr) {
  return window._dashboardTestHelpers.setClips(arr);
}
