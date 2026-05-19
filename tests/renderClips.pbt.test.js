/**
 * renderClips.pbt.test.js — Property-based tests for renderClips()
 *
 * Tests verify universal properties of the renderClips() function across
 * all valid clip inputs, ensuring the Video Editor removal is complete
 * and the Download button behaviour is correct.
 *
 * Properties validated:
 *   1. Clip Card never contains edit button to editor        (Requirement 3.1)
 *   2. Clip Card with clipUrl always shows Download button   (Requirements 4.1, 7.2)
 *   3. Clip Card without clipUrl never shows Download button (Requirement 4.3)
 *   4. Clip Card always shows core clip info                 (Requirements 3.2, 7.3)
 */

import { describe, it, expect, beforeEach } from 'vitest';
import fc from 'fast-check';
import { renderClips } from '../js/dashboard.test-wrapper.js';

// ─── DOM Setup ────────────────────────────────────────────────────────────────

beforeEach(() => {
  // Remove any leftover elements from previous test
  const existingGrid  = document.getElementById('clipsGrid');
  const existingEmpty = document.getElementById('emptyState');
  if (existingGrid)  existingGrid.remove();
  if (existingEmpty) existingEmpty.remove();

  // Create minimal DOM required by renderClips()
  const grid = document.createElement('div');
  grid.id = 'clipsGrid';
  document.body.appendChild(grid);

  const emptyState = document.createElement('div');
  emptyState.id = 'emptyState';
  document.body.appendChild(emptyState);

  // Globals required by renderClips() (API_BASE is computed at module load,
  // but formatDate / formatDuration are called inside the template)
  globalThis.API_BASE      = globalThis.API_BASE      ?? '';
  globalThis.currentUser   = globalThis.currentUser   ?? null;
});

// ─── Generators ───────────────────────────────────────────────────────────────

// Safe string: alphanumeric + common punctuation, no HTML special chars
// (avoids &, <, >, ", ' which renderClips() does not HTML-escape)
const safeString = fc.stringMatching(/^[a-zA-Z0-9 _\-\.!?()]{1,40}$/);

// Safe URL segment: alphanumeric + hyphens/underscores only
const safeUrlSegment = fc.stringMatching(/^[a-zA-Z0-9_\-]{1,20}$/);

const clipWithUrl = fc.record({
  id:          safeString,
  name:        safeString,
  viralScore:  fc.integer({ min: 1, max: 100 }),
  duration:    fc.integer({ min: 5, max: 300 }),
  status:      fc.constantFrom('completed', 'processing', 'draft', 'failed'),
  date:        fc.date().map(d => d.toISOString()),
  isFavorite:  fc.boolean(),
  clipUrl:     safeUrlSegment.map(s => `/clips/${s}.mp4`),
});

const clipWithoutUrl = fc.record({
  id:          safeString,
  name:        safeString,
  viralScore:  fc.integer({ min: 1, max: 100 }),
  duration:    fc.integer({ min: 5, max: 300 }),
  status:      fc.constantFrom('completed', 'processing', 'draft', 'failed'),
  date:        fc.date().map(d => d.toISOString()),
  isFavorite:  fc.boolean(),
  // clipUrl intentionally absent
});

// ─── Property Tests ───────────────────────────────────────────────────────────

describe('renderClips() — property-based tests', () => {

  /**
   * Property 1: Clip Card never contains edit button to editor
   * **Validates: Requirements 3.1**
   */
  it('Property 1: never renders a clip-edit-btn or any link to editor.html', () => {
    fc.assert(
      fc.property(
        fc.array(fc.oneof(clipWithUrl, clipWithoutUrl), { minLength: 1 }),
        (clips) => {
          renderClips(clips);
          const grid = document.getElementById('clipsGrid');
          expect(grid.querySelector('.clip-edit-btn')).toBeNull();
          expect(grid.innerHTML).not.toContain('editor.html');
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property 2: Clip Card with clipUrl always shows Download button
   * **Validates: Requirements 4.1, 7.2**
   */
  it('Property 2: clip with clipUrl always renders an <a download> pointing to that URL', () => {
    fc.assert(
      fc.property(
        clipWithUrl,
        (clip) => {
          renderClips([clip]);
          const grid  = document.getElementById('clipsGrid');
          const dlBtn = grid.querySelector('a[download]');
          expect(dlBtn).not.toBeNull();
          expect(dlBtn.getAttribute('href')).toContain(clip.clipUrl);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property 3: Clip Card without clipUrl never shows Download button
   * **Validates: Requirement 4.3**
   */
  it('Property 3: clip without clipUrl never renders an <a download>', () => {
    fc.assert(
      fc.property(
        clipWithoutUrl,
        (clip) => {
          renderClips([clip]);
          const grid = document.getElementById('clipsGrid');
          expect(grid.querySelector('a[download]')).toBeNull();
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property 4: Clip Card always shows core clip info
   * **Validates: Requirements 3.2, 7.3**
   */
  it('Property 4: always renders clip name, viral score, and favorite button', () => {
    fc.assert(
      fc.property(
        fc.oneof(clipWithUrl, clipWithoutUrl),
        (clip) => {
          renderClips([clip]);
          const grid = document.getElementById('clipsGrid');
          expect(grid.innerHTML).toContain(clip.name);
          expect(grid.innerHTML).toContain(String(clip.viralScore));
          expect(grid.querySelector('.clip-fav-btn')).not.toBeNull();
        }
      ),
      { numRuns: 100 }
    );
  });

});
