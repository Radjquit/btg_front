import { Component, inject, PLATFORM_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LANGUAGE_STORAGE_KEY, LanguageService } from './language';
import { provideTranslations } from './provide-translations';

/** The service restores the saved language after a render, so the tests need a component. */
@Component({ selector: 'app-host', template: '{{ language.current() }}' })
class Host {
  readonly language = inject(LanguageService);
}

describe('LanguageService', () => {
  let fixture: ComponentFixture<Host>;
  let language: LanguageService;

  async function start(): Promise<void> {
    fixture = TestBed.createComponent(Host);
    language = fixture.componentInstance.language;
    await fixture.whenStable();
  }

  async function toggle(): Promise<void> {
    language.toggle();
    await fixture.whenStable();
  }

  function reset(): void {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    localStorage.clear();
    document.documentElement.removeAttribute('lang');
  }

  beforeEach(() => {
    reset();
    TestBed.configureTestingModule({ providers: [provideTranslations()] });
  });

  afterEach(reset);

  it('should start in French', async () => {
    await start();

    expect(language.current()).toBe('fr');
    expect(language.other()).toBe('en');
    expect(document.documentElement.lang).toBe('fr');
  });

  it('should switch to English and back, with the lang attribute of the page', async () => {
    await start();

    await toggle();
    expect(language.current()).toBe('en');
    expect(language.other()).toBe('fr');
    expect(document.documentElement.lang).toBe('en');

    await toggle();
    expect(language.current()).toBe('fr');
    expect(document.documentElement.lang).toBe('fr');
  });

  it('should save the language only when the visitor switches', async () => {
    await start();
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBeNull();

    await toggle();
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en');
  });

  it('should restore the saved language after the first render', async () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en');

    await start();

    expect(language.current()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });

  it('should ignore an unknown saved language', async () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'de');

    await start();

    expect(language.current()).toBe('fr');
  });

  it('should start in French and still switch when localStorage is unavailable', async () => {
    const unavailable = () => {
      throw new Error('localStorage is unavailable');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(unavailable);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(unavailable);

    await start();
    expect(language.current()).toBe('fr');

    await toggle();
    expect(language.current()).toBe('en');
  });

  it('should never use localStorage on the server', async () => {
    // afterNextRender checks ngServerMode, isPlatformBrowser checks PLATFORM_ID.
    vi.stubGlobal('ngServerMode', true);
    TestBed.overrideProvider(PLATFORM_ID, { useValue: 'server' });
    const storage = vi.spyOn(window, 'localStorage', 'get');

    await start();

    expect(language.current()).toBe('fr');
    expect(storage).not.toHaveBeenCalled();
  });
});
