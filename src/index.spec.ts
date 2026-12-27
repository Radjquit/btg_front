/// <reference types="node" />
import { readFileSync } from 'node:fs';

import { COLOR_MODE_STORAGE_KEY, COLOR_MODES } from './app/color-mode/color-mode';

describe('index.html', () => {
  function reset(): void {
    vi.restoreAllMocks();
    localStorage.clear();
    document.documentElement.removeAttribute('data-color-mode');
  }

  beforeEach(reset);
  afterEach(reset);

  /** Runs the script of the page, like the browser before the first display. */
  function runScript(): void {
    const html = readFileSync('src/index.html', 'utf-8');
    const script = new DOMParser()
      .parseFromString(html, 'text/html')
      .querySelector('head script[src="color-mode.js"]');
    expect(script, 'the script of index.html').not.toBeNull();
    // With one of them, the browser could draw the page before running the script.
    expect(['async', 'defer', 'type'].filter((name) => script!.hasAttribute(name))).toEqual([]);
    new Function(readFileSync('public/color-mode.js', 'utf-8'))();
  }

  function mode(): string | null {
    return document.documentElement.getAttribute('data-color-mode');
  }

  it.each(COLOR_MODES)('should apply the saved %s mode before Angular starts', (saved) => {
    localStorage.setItem(COLOR_MODE_STORAGE_KEY, saved);

    runScript();

    expect(mode()).toBe(saved);
  });

  it('should let the page follow the device when no mode is saved', () => {
    runScript();

    expect(mode()).toBeNull();
  });

  it('should ignore an unknown saved mode', () => {
    localStorage.setItem(COLOR_MODE_STORAGE_KEY, 'sepia');

    runScript();

    expect(mode()).toBeNull();
  });

  it('should do nothing when localStorage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('localStorage is unavailable');
    });

    runScript();

    expect(mode()).toBeNull();
  });
});
