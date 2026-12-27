import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LanguageService } from '../language/language';
import { provideTranslations } from '../language/provide-translations';
import { Health } from './health/health';
import { Liveness } from './liveness/liveness';
import { ReadinessDetails } from './readiness-details/readiness-details';
import { Readiness } from './readiness/readiness';

interface HealthCheck {
  name: string;
  frenchName: string;
  component: Type<unknown>;
  url: string;
}

const PUBLIC_CHECKS: HealthCheck[] = [
  { name: 'Health', frenchName: 'Santé', component: Health, url: '/api/actuator/health' },
  {
    name: 'Liveness',
    frenchName: 'Vivacité',
    component: Liveness,
    url: '/api/actuator/health/liveness',
  },
  {
    name: 'Readiness',
    frenchName: 'Disponibilité',
    component: Readiness,
    url: '/api/actuator/health/readiness',
  },
];
const DETAILS: HealthCheck = {
  name: 'Readiness details',
  frenchName: 'Détails de la disponibilité',
  component: ReadinessDetails,
  url: '/api/actuator/health/readiness-details',
};

let fixture: ComponentFixture<unknown>;
let element: HTMLElement;
let http: HttpTestingController;

function setUp(component: Type<unknown>): void {
  TestBed.configureTestingModule({
    providers: [provideHttpClientTesting(), provideTranslations()],
  });
  http = TestBed.inject(HttpTestingController);
  fixture = TestBed.createComponent(component);
  element = fixture.nativeElement;
  fixture.detectChanges();
}

function button(): HTMLButtonElement {
  return element.querySelector<HTMLButtonElement>('button')!;
}

function ping(): void {
  button().click();
  fixture.detectChanges();
}

async function settle(): Promise<void> {
  await fixture.whenStable();
  fixture.detectChanges();
}

async function switchToEnglish(): Promise<void> {
  TestBed.inject(LanguageService).toggle();
  await settle();
}

function text(selector: string): string | undefined {
  return element.querySelector(selector)?.textContent?.trim();
}

afterEach(() => localStorage.clear());

describe.each([...PUBLIC_CHECKS, DETAILS])('$name', ({ name, frenchName, component, url }) => {
  beforeEach(() => setUp(component));
  afterEach(() => http.verify());

  it('should show its title and send nothing before the first ping', () => {
    expect(text('h2')).toBe(frenchName);
    expect(button().textContent).toContain('Tester');
    http.expectNone(url);
    expect(element.querySelector('.result')).toBeNull();
  });

  it('should send a GET request and disable the button while loading', async () => {
    ping();

    const pending = http.expectOne(url);
    expect(pending.request.method).toBe('GET');
    expect(button().disabled).toBe(true);

    pending.flush('{"status":"UP"}');
    await settle();
    expect(button().disabled).toBe(false);
  });

  it('should show the status and the raw body of a success', async () => {
    ping();
    http.expectOne(url).flush('{"status":"UP"}');
    await settle();

    expect(text('.result--success .result__status')).toBe('200');
    expect(text('.result--success .result__body')).toBe('{"status":"UP"}');
  });

  it('should show the status and the raw body of a 503', async () => {
    ping();
    http
      .expectOne(url)
      .flush('{"status":"DOWN"}', { status: 503, statusText: 'Service Unavailable' });
    await settle();

    expect(text('.result--error .result__status')).toBe('503');
    expect(text('.result--error .result__body')).toBe('{"status":"DOWN"}');
  });

  it('should say that the backend is unreachable when there is no response', async () => {
    ping();
    http.expectOne(url).error(new ProgressEvent('error'));
    await settle();

    expect(element.querySelector('.result__status')).toBeNull();
    expect(text('.result--error .result__body')).toBe('Serveur injoignable');
  });

  it('should show its texts in English after switching', async () => {
    ping();
    http.expectOne(url).error(new ProgressEvent('error'));
    await settle();

    await switchToEnglish();

    expect(text('h2')).toBe(name);
    expect(button().textContent).toContain('Ping');
    expect(text('.result--error .result__body')).toBe('Backend unreachable');
  });

  it('should send a new request on each ping and replace the result', async () => {
    ping();
    http.expectOne(url).flush('', { status: 503, statusText: 'Service Unavailable' });
    await settle();

    ping();
    http.expectOne(url).flush('second');
    await settle();

    expect(element.querySelector('.result--error')).toBeNull();
    expect(text('.result--success .result__body')).toBe('second');
  });
});

describe.each(PUBLIC_CHECKS)('$name login', ({ component, url }) => {
  it('should not ask for a password or send a login', () => {
    setUp(component);
    ping();

    expect(element.querySelector('input')).toBeNull();
    expect(http.expectOne(url).request.headers.has('Authorization')).toBe(false);
  });
});

describe('Readiness details login', () => {
  beforeEach(() => setUp(ReadinessDetails));
  afterEach(() => http.verify());

  function typePassword(password: string): void {
    const input = element.querySelector<HTMLInputElement>('input[type=password]')!;
    input.value = password;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  it('should label the password in French, then in English after switching', async () => {
    expect(text('label')).toBe('Mot de passe');

    await switchToEnglish();
    expect(text('label')).toBe('Password');
  });

  it('should send the typed password as basic auth', () => {
    typePassword('secret');
    ping();

    const { headers } = http.expectOne(DETAILS.url).request;
    expect(headers.get('Authorization')).toBe(`Basic ${btoa('user:secret')}`);
  });

  it('should ask the backend not to open the login window of the browser', () => {
    ping();

    const { headers } = http.expectOne(DETAILS.url).request;
    expect(headers.get('X-Requested-With')).toBe('XMLHttpRequest');
  });

  it('should not send a request when the password changes after a ping', async () => {
    ping();
    http.expectOne(DETAILS.url).flush('', { status: 401, statusText: 'Unauthorized' });
    await settle();
    expect(text('.result--error .result__status')).toBe('401');

    typePassword('other');
    http.expectNone(DETAILS.url);
  });
});
