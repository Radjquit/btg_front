import { Component, inject, PLATFORM_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { COLOR_MODE_STORAGE_KEY, COLOR_MODES, ColorModeService } from './color-mode';

/** The service reads the browser after a render, so the tests need a component. */
@Component({ selector: 'app-host', template: '{{ colorMode.current() }}' })
class Host {
  readonly colorMode = inject(ColorModeService);
}

describe('ColorModeService', () => {
  let fixture: ComponentFixture<Host>;
  let colorMode: ColorModeService;

  /** The `matchMedia` of jsdom always answers light. */
  function stubDevice(device: 'light' | 'dark') {
    const matchMedia = vi.fn((query: string) => ({
      matches: query === `(prefers-color-scheme: ${device})`,
    }));
    vi.stubGlobal('matchMedia', matchMedia);
    return matchMedia;
  }

  async function start(): Promise<void> {
    fixture = TestBed.createComponent(Host);
    colorMode = fixture.componentInstance.colorMode;
    await fixture.whenStable();
  }

  function expectMode(mode: string): void {
    expect(fixture.nativeElement.textContent).toBe(mode);
    expect(document.documentElement.getAttribute('data-color-mode')).toBe(mode);
  }

  function reset(): void {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    localStorage.clear();
    document.documentElement.removeAttribute('data-color-mode');
  }

  beforeEach(() => {
    reset();
    stubDevice('light');
  });

  afterEach(reset);

  it.each(['light', 'dark'] as const)('should start in %s like the device', async (device) => {
    stubDevice(device);

    await start();

    expectMode(device);
  });

  it.each([
    { saved: 'light', device: 'dark' },
    { saved: 'dark', device: 'light' },
    { saved: 'accessible', device: 'dark' },
  ] as const)(
    'should restore the saved $saved mode on a $device device',
    async ({ saved, device }) => {
      stubDevice(device);
      localStorage.setItem(COLOR_MODE_STORAGE_KEY, saved);

      await start();

      expectMode(saved);
    },
  );

  it('should display each chosen mode', async () => {
    await start();

    for (const mode of [...COLOR_MODES].reverse()) {
      colorMode.choose(mode);
      await fixture.whenStable();

      expectMode(mode);
    }
  });

  it('should save the mode only when the visitor chooses one', async () => {
    stubDevice('dark');
    await start();
    expect(localStorage.getItem(COLOR_MODE_STORAGE_KEY)).toBeNull();

    colorMode.choose('accessible');
    expect(localStorage.getItem(COLOR_MODE_STORAGE_KEY)).toBe('accessible');
  });

  it('should ignore an unknown saved mode and follow the device', async () => {
    stubDevice('dark');
    localStorage.setItem(COLOR_MODE_STORAGE_KEY, 'sepia');

    await start();

    expectMode('dark');
  });

  it('should follow the device and still change mode when localStorage is unavailable', async () => {
    const unavailable = () => {
      throw new Error('localStorage is unavailable');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(unavailable);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(unavailable);
    stubDevice('dark');

    await start();
    expectMode('dark');

    colorMode.choose('accessible');
    await fixture.whenStable();
    expectMode('accessible');
  });

  it('should never read the browser on the server', async () => {
    // afterNextRender checks ngServerMode, isPlatformBrowser checks PLATFORM_ID.
    vi.stubGlobal('ngServerMode', true);
    TestBed.overrideProvider(PLATFORM_ID, { useValue: 'server' });
    const storage = vi.spyOn(window, 'localStorage', 'get');
    const matchMedia = stubDevice('dark');

    await start();

    expect(fixture.nativeElement.textContent).toBe('light');
    expect(document.documentElement.hasAttribute('data-color-mode')).toBe(false);
    expect(storage).not.toHaveBeenCalled();
    expect(matchMedia).not.toHaveBeenCalled();
  });
});
