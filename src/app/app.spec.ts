import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { App } from './app';
import { provideTranslations } from './language/provide-translations';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let element: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClientTesting(), provideTranslations()],
    });
    fixture = TestBed.createComponent(App);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  afterEach(() => localStorage.clear());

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
});
