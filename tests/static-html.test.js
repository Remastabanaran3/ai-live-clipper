/**
 * static-html.test.js — Parses dashboard.html and index.html with jsdom
 * and verifies that Video Editor references have been removed and new
 * content is in place.
 *
 * Requirements validated: 2.1, 2.2, 5.1, 5.2, 5.3, 5.4, 6.1, 6.2, 6.3
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { JSDOM } from 'jsdom';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

// ─── Parse HTML files once ────────────────────────────────────────────────────

let dashboardDoc;
let indexDoc;

beforeAll(() => {
  const dashboardHtml = readFileSync(resolve(root, 'dashboard.html'), 'utf-8');
  const indexHtml = readFileSync(resolve(root, 'index.html'), 'utf-8');

  dashboardDoc = new JSDOM(dashboardHtml).window.document;
  indexDoc = new JSDOM(indexHtml).window.document;
});

// ─── dashboard.html tests ─────────────────────────────────────────────────────

describe('dashboard.html — sidebar navigation', () => {
  it('does NOT contain a link to editor.html (Requirement 2.1)', () => {
    const editorLinks = dashboardDoc.querySelectorAll('a[href="editor.html"]');
    expect(editorLinks.length).toBe(0);
  });

  it('still has a Dashboard link (Requirement 2.2)', () => {
    const links = Array.from(dashboardDoc.querySelectorAll('.sidebar-nav .sidebar-link'));
    const texts = links.map(l => l.textContent.trim());
    expect(texts.some(t => t.includes('Dashboard'))).toBe(true);
  });

  it('still has a Buat Clip Baru link (Requirement 2.2)', () => {
    const links = Array.from(dashboardDoc.querySelectorAll('.sidebar-nav .sidebar-link'));
    const texts = links.map(l => l.textContent.trim());
    expect(texts.some(t => t.includes('Buat Clip Baru'))).toBe(true);
  });

  it('still has a Live Stream link (Requirement 2.2)', () => {
    const links = Array.from(dashboardDoc.querySelectorAll('.sidebar-nav .sidebar-link'));
    const texts = links.map(l => l.textContent.trim());
    expect(texts.some(t => t.includes('Live Stream'))).toBe(true);
  });

  it('still has a Storage link (Requirement 2.2)', () => {
    const links = Array.from(dashboardDoc.querySelectorAll('.sidebar-nav .sidebar-link'));
    const texts = links.map(l => l.textContent.trim());
    expect(texts.some(t => t.includes('Storage'))).toBe(true);
  });

  it('still has a Folder Saya link (Requirement 2.2)', () => {
    const links = Array.from(dashboardDoc.querySelectorAll('.sidebar-nav .sidebar-link'));
    const texts = links.map(l => l.textContent.trim());
    expect(texts.some(t => t.includes('Folder Saya'))).toBe(true);
  });

  it('still has a Favorit link (Requirement 2.2)', () => {
    const links = Array.from(dashboardDoc.querySelectorAll('.sidebar-nav .sidebar-link'));
    const texts = links.map(l => l.textContent.trim());
    expect(texts.some(t => t.includes('Favorit'))).toBe(true);
  });

  it('still has an Upgrade Pro link (Requirement 2.2)', () => {
    const links = Array.from(dashboardDoc.querySelectorAll('.sidebar-nav .sidebar-link'));
    const texts = links.map(l => l.textContent.trim());
    expect(texts.some(t => t.includes('Upgrade Pro'))).toBe(true);
  });

  it('still has a Pengaturan link (Requirement 2.2)', () => {
    const links = Array.from(dashboardDoc.querySelectorAll('.sidebar-nav .sidebar-link'));
    const texts = links.map(l => l.textContent.trim());
    expect(texts.some(t => t.includes('Pengaturan'))).toBe(true);
  });
});

// ─── index.html tests ─────────────────────────────────────────────────────────

describe('index.html — features section', () => {
  it('does NOT contain a feature-card with text "AI Video Editor" (Requirement 5.1)', () => {
    const featureCards = Array.from(indexDoc.querySelectorAll('.feature-card'));
    const hasEditorCard = featureCards.some(card =>
      card.textContent.includes('AI Video Editor')
    );
    expect(hasEditorCard).toBe(false);
  });

  it('has a feature-card with text "Download & Edit Bebas" (Requirement 5.3)', () => {
    const featureCards = Array.from(indexDoc.querySelectorAll('.feature-card'));
    const hasDownloadCard = featureCards.some(card =>
      card.textContent.includes('Download & Edit Bebas')
    );
    expect(hasDownloadCard).toBe(true);
  });
});

describe('index.html — footer', () => {
  it('does NOT contain a link to editor.html in the footer (Requirement 5.2)', () => {
    const footer = indexDoc.querySelector('footer');
    expect(footer).not.toBeNull();
    const editorLinks = footer.querySelectorAll('a[href="editor.html"]');
    expect(editorLinks.length).toBe(0);
  });
});

describe('index.html — How It Works step 3', () => {
  it('step 3 does NOT contain "Upload langsung" (Requirement 5.4)', () => {
    const stepCards = Array.from(indexDoc.querySelectorAll('.step-card'));
    // Step 3 is the card with step-number "03"
    const step3 = stepCards.find(card => {
      const num = card.querySelector('.step-number');
      return num && num.textContent.trim() === '03';
    });
    expect(step3).not.toBeUndefined();
    expect(step3.textContent).not.toContain('Upload langsung');
  });
});

describe('index.html — hero section', () => {
  it('hero desc does NOT contain "tanpa editing manual" (Requirement 6.1)', () => {
    const heroDesc = indexDoc.querySelector('.hero-desc');
    expect(heroDesc).not.toBeNull();
    expect(heroDesc.textContent).not.toContain('tanpa editing manual');
  });
});

describe('index.html — pricing Pro section', () => {
  it('pricing Pro section does NOT contain "Upload langsung sosmed" (Requirement 6.2, 6.3)', () => {
    // Find the Pro pricing card (contains "Pro" plan name and is featured)
    const pricingCards = Array.from(indexDoc.querySelectorAll('.pricing-card'));
    const proCard = pricingCards.find(card => {
      const planName = card.querySelector('.plan-name');
      return planName && planName.textContent.trim() === 'Pro';
    });
    expect(proCard).not.toBeUndefined();
    expect(proCard.textContent).not.toContain('Upload langsung sosmed');
  });
});
