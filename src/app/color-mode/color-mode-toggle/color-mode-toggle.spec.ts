import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LanguageService } from '../../language/language';
import { COLOR_MODE_STORAGE_KEY } from '../color-mode';
import { ColorModeToggle } from './color-mode-toggle';

describe('ColorModeToggle', () => {
  let fixture: ComponentFixture<ColorModeToggle>;
  let element: HTMLElement;

  function reset(): void {
    localStorage.clear();
    document.documentElement.removeAttribute('data-color-mode');
  }

  beforeEach(reset);
  afterEach(reset);

  async function start(): Promise<void> {
    fixture = TestBed.createComponent(ColorModeToggle);
    element = fixture.nativeElement;
    await fixture.whenStable();
  }

  function radios(): HTMLInputElement[] {
    return [...element.querySelectorAll<HTMLInputElement>('input[type=radio]')];
  }

  function name(radio: HTMLInputElement): string | undefined {
    return radio.labels?.[0]?.textContent.trim();
  }

  function selected(): (string | undefined)[] {
    return radios()
      .filter((radio) => radio.checked)
      .map(name);
  }

  async function choose(mode: string): Promise<void> {
    const radio = radios().find((candidate) => name(candidate) === mode);
    expect(radio, `the button "${mode}"`).toBeDefined();
    radio!.click();
    await fixture.whenStable();
  }

  it('should offer the three modes in one group, on the current one', async () => {
    await start();

    expect(radios().map(name)).toEqual(['Clair', 'Sombre', 'Accessible']);
    expect(new Set(radios().map((radio) => radio.name)).size).toBe(1);
    expect(selected()).toEqual(['Clair']);
  });

  it('should name the group for screen readers without showing the name', async () => {
    await start();

    expect(element.querySelector('fieldset')?.getAttribute('aria-label')).toBe('Couleurs');
    expect(element.textContent).not.toContain('Couleurs');
  });

  it('should show the restored mode', async () => {
    localStorage.setItem(COLOR_MODE_STORAGE_KEY, 'accessible');

    await start();

    expect(selected()).toEqual(['Accessible']);
  });

  it('should apply and save the chosen mode', async () => {
    await start();

    await choose('Sombre');

    expect(selected()).toEqual(['Sombre']);
    expect(document.documentElement.getAttribute('data-color-mode')).toBe('dark');
    expect(localStorage.getItem(COLOR_MODE_STORAGE_KEY)).toBe('dark');
  });

  it('should show its texts in English after switching, with the same mode', async () => {
    await start();
    await choose('Sombre');

    TestBed.inject(LanguageService).toggle();
    await fixture.whenStable();

    expect(element.querySelector('fieldset')?.getAttribute('aria-label')).toBe('Colors');
    expect(radios().map(name)).toEqual(['Light', 'Dark', 'Accessible']);
    expect(selected()).toEqual(['Dark']);
  });
});
