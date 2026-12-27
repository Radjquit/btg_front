import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { App } from './app';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let element: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(App);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-color-mode');
  });

  function titles(): string[] {
    return [...element.querySelectorAll('h2')].map((title) => title.textContent.trim());
  }

  async function switchLanguage(): Promise<void> {
    element.querySelector<HTMLButtonElement>('header button')!.click();
    await fixture.whenStable();
  }

  it('should show the four health checks in French, then in English after a click', async () => {
    expect(titles()).toEqual(['Santé', 'Vivacité', 'Disponibilité', 'Détails de la disponibilité']);

    await switchLanguage();

    expect(titles()).toEqual(['Health', 'Liveness', 'Readiness', 'Readiness details']);
  });

  it('should have one main heading, in both languages', async () => {
    const headings = () => [...element.querySelectorAll('h1')].map((h1) => h1.textContent.trim());
    expect(headings()).toEqual(['État du serveur']);
    expect(element.querySelector('main')?.firstElementChild?.tagName).toBe('H1');

    await switchLanguage();

    expect(headings()).toEqual(['Backend status']);
  });

  it('should set the page title, in both languages', async () => {
    expect(document.title).toBe('État du serveur - BTG');

    await switchLanguage();

    expect(document.title).toBe('Backend status - BTG');
  });

  it('should never use the same id twice', () => {
    const ids = [...element.querySelectorAll('[id]')].map(({ id }) => id);

    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('should keep the typed password and the displayed result after switching', async () => {
    const details = element.querySelector('app-readiness-details')!;
    const password = details.querySelector('input')!;
    password.value = 'secret';
    password.dispatchEvent(new Event('input'));
    details.querySelector('button')!.click();
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne('/api/actuator/health/readiness-details')
      .flush('{"status":"UP"}');
    await fixture.whenStable();
    expect(details.querySelector('.result__body')?.textContent).toBe('{"status":"UP"}');

    await switchLanguage();

    expect(details.querySelector('h2')?.textContent.trim()).toBe('Readiness details');
    expect(details.querySelector('input')?.value).toBe('secret');
    expect(details.querySelector('.result__body')?.textContent).toBe('{"status":"UP"}');
  });

  it('should keep the typed password and the displayed result after changing the colors', async () => {
    const dark = element.querySelector<HTMLInputElement>('header input[value=dark]');
    expect(dark, 'the button of the dark mode').not.toBeNull();
    const details = element.querySelector('app-readiness-details')!;
    const password = details.querySelector('input')!;
    password.value = 'secret';
    password.dispatchEvent(new Event('input'));
    details.querySelector('button')!.click();
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne('/api/actuator/health/readiness-details')
      .flush('{"status":"UP"}');
    await fixture.whenStable();

    dark!.click();
    await fixture.whenStable();

    expect(document.documentElement.getAttribute('data-color-mode')).toBe('dark');
    expect(details.querySelector('input')?.value).toBe('secret');
    expect(details.querySelector('.result__body')?.textContent).toBe('{"status":"UP"}');
  });
});
