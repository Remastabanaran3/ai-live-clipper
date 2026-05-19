/**
 * smoke.test.js — Verifies that deleted Video Editor files no longer exist
 *
 * Requirements validated: 1.1, 1.2, 1.3
 */

import { describe, it, expect } from 'vitest';
import { existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
// Root of ai-live-clipper/ (one level up from tests/)
const root = resolve(__dirname, '..');

describe('Deleted Video Editor files no longer exist', () => {
  it('editor.html does NOT exist in ai-live-clipper/', () => {
    // Requirement 1.1
    expect(existsSync(resolve(root, 'editor.html'))).toBe(false);
  });

  it('js/editor.js does NOT exist in ai-live-clipper/js/', () => {
    // Requirement 1.2
    expect(existsSync(resolve(root, 'js', 'editor.js'))).toBe(false);
  });

  it('css/editor.css does NOT exist in ai-live-clipper/css/', () => {
    // Requirement 1.3
    expect(existsSync(resolve(root, 'css', 'editor.css'))).toBe(false);
  });
});
