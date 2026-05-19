/**
 * openClipDetail.pbt.test.js — Property-based tests for openClipDetail()
 *
 * Tests verify universal properties of the openClipDetail() function across
 * all valid clip inputs, ensuring the Video Editor removal is complete
 * and the Download MP4 button behaviour is correct in the detail modal.
 *
 * Properties validated:
 *   5. Modal detail clip never contains navigation to editor  (Requirements 3.3, 8.2)
 *   6. Modal detail clip with clipUrl always shows Download MP4 button (Requirements 8.1, 8.3)
 */

import { describe, it, expect, beforeEach } from 'vitest';
import fc from 'fast-check';
import { openClipDetail, setClips } from '../js/dashboard.test-wrapper.js';

// ─── DOM Setup ────────────────────────────────────────────────────────────────

beforeEach(() => {
  // Remove any leftover elements from previous test
  const existingContent = document.getElementById('clipDetailContent');
  const existingModal   = document.getElementById('clipDetailModal');
  if (existingContent) existingContent.remove();
  if (existingModal)   existingModal.remove();

  // Create minimal DOM required by openClipDetail()
  const content = document.createElement('div');
  content.id = 'clipDetailContent';
  document.body.appendChild(content);

  const modal = document.createElement('div');
  modal.id = 'clipDetailModal';
  document.body.appendChild(modal);
});

// ─── Generators ───────────────────────────────────────────────────────────────

// Safe string: alphanumeric + common punctuation, no HTML special chars
const safeString = fc.stringMatching(/^[a-zA-Z0-9 _\-\.!?()]{1,40}$/);

// Safe URL segment: alphanumeric + hyphens/underscores only
const safeUrlSegment = fc.stringMatching(/^[a-zA-Z0-9_\-]{1,20}$/);

const clipWithUrl = fc.record({
  id:         safeString,
  name:       safeString,
  viralScore: fc.integer({ min: 1, max: 100 }),
  duration:   fc.integer({ min: 5, max: 300 }),
  status:     fc.constantFrom('completed', 'processing', 'draft', 'failed'),
  date:       fc.date().map(d => d.toISOString()),
  isFavorite: fc.boolean(),
  clipUrl:    safeUrlSegment.map(s => `/clips/${s}.mp4`),
});

const clipWithoutUrl = fc.record({
  id:         safeString,
  name:       safeString,
  viralScore: fc.integer({ min: 1, max: 100 }),
  duration:   fc.integer({ min: 5, max: 300 }),
  status:     fc.constantFrom('completed', 'processing', 'draft', 'failed'),
  date:       fc.date().map(d => d.toISOString()),
  isFavorite: fc.boolean(),
  // clipUrl intentionally absent
});

// ─── Property Tests ───────────────────────────────────────────────────────────

describe('openClipDetail() — property-based tests', () => {

  /**
   * Property 5: Modal detail clip never contains navigation to editor
   * **Validates: Requirements 3.3, 8.2**
   */
  it('Property 5: never renders editor.html link, "Edit di Editor" text, or goToEditorBtn', () => {
    fc.assert(
      fc.property(
        fc.oneof(clipWithUrl, clipWithoutUrl),
        (clip) => {
          // Inject clip into module-level clips array so openClipDetail can find it
          setClips([clip]);
          openClipDetail(clip.id);

          const content = document.getElementById('clipDetailContent');
          expect(content.innerHTML).not.toContain('editor.html');
          expect(content.innerHTML).not.toContain('Edit di Editor');
          expect(document.getElementById('goToEditorBtn')).toBeNull();
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property 6: Modal detail clip with clipUrl always shows Download MP4 button
   * **Validates: Requirements 8.1, 8.3**
   */
  it('Property 6: clip with clipUrl always renders "Download MP4" text and a [download] element', () => {
    fc.assert(
      fc.property(
        clipWithUrl,
        (clip) => {
          // Inject clip into module-level clips array so openClipDetail can find it
          setClips([clip]);
          openClipDetail(clip.id);

          const content = document.getElementById('clipDetailContent');
          expect(content.innerHTML).toContain('Download MP4');
          const dlEl = content.querySelector('[download]');
          expect(dlEl).not.toBeNull();
        }
      ),
      { numRuns: 100 }
    );
  });

});
