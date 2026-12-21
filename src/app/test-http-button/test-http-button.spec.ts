import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TestHttpButton } from './test-http-button';

const LOCAL_URL = 'http://localhost/api/public/healthcheck/local';
const VPS_URL = 'https://radjquit.com/api/public/healthcheck/vps';

describe('TestHttpButton', () => {
  let component: TestHttpButton;
  let fixture: ComponentFixture<TestHttpButton>;
  let element: HTMLElement;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHttpButton],
      providers: [provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(TestHttpButton);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  function typePassword(password: string): void {
    const input = element.querySelector<HTMLInputElement>('#password')!;
    input.value = password;
    input.dispatchEvent(new Event('input'));
  }

  function selectMode(mode: 'local' | 'vps'): void {
    const select = element.querySelector<HTMLSelectElement>('#mode')!;
    select.value = mode;
    select.dispatchEvent(new Event('change'));
  }

  function button(): HTMLButtonElement {
    return element.querySelector<HTMLButtonElement>('button')!;
  }

  function clickSend(): void {
    button().click();
    fixture.detectChanges();
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not send a request or show a result before the button is clicked', () => {
    typePassword('secret');
    fixture.detectChanges();

    http.expectNone(LOCAL_URL);
    expect(element.querySelector('.result')).toBeNull();
  });

  it('should call the local URL with the typed password as basic auth', () => {
    typePassword('secret');
    clickSend();

    const { request } = http.expectOne(LOCAL_URL);
    expect(request.method).toBe('GET');
    expect(request.headers.get('Authorization')).toBe(`Basic ${btoa('user:secret')}`);
  });

  it('should call the VPS URL when the vps mode is selected', () => {
    selectMode('vps');
    clickSend();

    const { request } = http.expectOne(VPS_URL);
    expect(request.method).toBe('GET');
    expect(request.headers.get('Authorization')).toBe(`Basic ${btoa('user:')}`);
  });

  it('should disable the button while the request is loading', async () => {
    clickSend();

    expect(button().disabled).toBe(true);
    expect(button().textContent).toContain('Sending...');

    http.expectOne(LOCAL_URL).flush('OK');
    await fixture.whenStable();
    fixture.detectChanges();

    expect(button().disabled).toBe(false);
    expect(button().textContent).toContain('Send request');
  });

  it('should show the status and the body of a successful response', async () => {
    clickSend();
    http.expectOne(LOCAL_URL).flush('Backend is up');
    await fixture.whenStable();
    fixture.detectChanges();

    const result = element.querySelector('.result--success');
    expect(result?.querySelector('.result__status')?.textContent).toBe('200');
    expect(result?.querySelector('.result__message')?.textContent).toBe('Backend is up');
    expect(element.querySelector('.result--error')).toBeNull();
  });

  it('should show the status of a failed response', async () => {
    clickSend();
    http.expectOne(LOCAL_URL).flush('Nope', { status: 401, statusText: 'Unauthorized' });
    await fixture.whenStable();
    fixture.detectChanges();

    const result = element.querySelector('.result--error');
    expect(result?.querySelector('.result__status')?.textContent).toBe('401');
    expect(element.querySelector('.result--success')).toBeNull();
  });

  it('should send the request again when the button is clicked a second time', async () => {
    clickSend();
    http.expectOne(LOCAL_URL).flush('first');
    await fixture.whenStable();
    fixture.detectChanges();

    clickSend();
    http.expectOne(LOCAL_URL).flush('second');
    await fixture.whenStable();
    fixture.detectChanges();

    expect(element.querySelector('.result__message')?.textContent).toBe('second');
  });
});
