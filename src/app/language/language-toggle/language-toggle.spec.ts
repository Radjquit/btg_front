import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LanguageToggle } from './language-toggle';

describe('LanguageToggle', () => {
  let fixture: ComponentFixture<LanguageToggle>;
  let toggle: HTMLButtonElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(LanguageToggle);
    await fixture.whenStable();
    toggle = (fixture.nativeElement as HTMLElement).querySelector('button')!;
  });

  afterEach(() => localStorage.clear());

  async function click(): Promise<void> {
    toggle.click();
    await fixture.whenStable();
  }

  function expectEnglishName(): void {
    expect(toggle.getAttribute('aria-label')).toBe('English');
    expect(toggle.lang).toBe('en');
  }

  it('should be a switch between FR and EN', () => {
    expect(toggle.type).toBe('button');
    expect(toggle.getAttribute('role')).toBe('switch');
    expect(toggle.textContent.trim()).toMatch(/^FR\s*EN$/);
  });

  it('should be off in French, on in English after a click, and off after a second one', async () => {
    expect(toggle.getAttribute('aria-checked')).toBe('false');

    await click();
    expect(toggle.getAttribute('aria-checked')).toBe('true');

    await click();
    expect(toggle.getAttribute('aria-checked')).toBe('false');
  });

  it('should keep the name "English", in English, in both languages', async () => {
    expectEnglishName();

    await click();
    expectEnglishName();
  });
});
