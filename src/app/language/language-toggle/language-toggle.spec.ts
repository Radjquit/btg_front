import { TestBed } from '@angular/core/testing';

import { provideTranslations } from '../provide-translations';
import { LanguageToggle } from './language-toggle';

describe('LanguageToggle', () => {
  afterEach(() => localStorage.clear());

  it('should show the language it switches to, in that language', async () => {
    TestBed.configureTestingModule({ providers: [provideTranslations()] });
    const fixture = TestBed.createComponent(LanguageToggle);
    await fixture.whenStable();

    const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
    expect(button.getAttribute('type')).toBe('button');
    expect(button.textContent.trim()).toBe('English');
    expect(button.lang).toBe('en');

    button.click();
    await fixture.whenStable();

    expect(button.textContent.trim()).toBe('Français');
    expect(button.lang).toBe('fr');
  });
});
