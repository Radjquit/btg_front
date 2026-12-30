import { Console } from 'node:console';
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { saveLogs } from './save-logs';

const ONE_DAY = 24 * 60 * 60 * 1000;

describe('saveLogs', () => {
  const originalStdoutWrite = process.stdout.write;
  const originalStderrWrite = process.stderr.write;
  let folder: string;
  let file: string;
  let consoleOutput: string;

  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'save-logs-'));
    file = join(folder, 'front.log');
    consoleOutput = '';

    // Stands for the real console: keeps what reaches it instead of displaying it.
    const keepOutput = ((text: string | Uint8Array, ...others: unknown[]) => {
      consoleOutput += typeof text === 'string' ? text : Buffer.from(text).toString();
      const callback = others.find((other) => typeof other === 'function');
      callback?.();
      return true;
    }) as typeof process.stdout.write;
    process.stdout.write = keepOutput;
    process.stderr.write = keepOutput;

    // The console of Vitest doesn't write to process.stdout, unlike the one of the server.
    vi.stubGlobal('console', new Console(process.stdout, process.stderr));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    process.removeAllListeners('uncaughtExceptionMonitor');
    process.stdout.write = originalStdoutWrite;
    process.stderr.write = originalStderrWrite;
    rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  });

  const read = (path: string) => (existsSync(path) ? readFileSync(path, 'utf8') : '');

  const unzip = (name: string) => gunzipSync(readFileSync(join(folder, name))).toString();
  const oldFile = (day: number) => `front.log.2026-01-${String(day).padStart(2, '0')}.0.gz`;

  it('only writes to the console without a file', () => {
    saveLogs(undefined);
    console.log('a message');

    expect(consoleOutput).toContain('a message');
    expect(readdirSync(folder)).toEqual([]);
  });

  it('writes messages and errors to the file and to the console', async () => {
    saveLogs(file);
    console.log('a message');
    console.error('an error');

    await vi.waitFor(() => {
      expect(read(file)).toContain('a message');
      expect(read(file)).toContain('an error');
    });
    expect(consoleOutput).toContain('a message');
    expect(consoleOutput).toContain('an error');
  });

  it('writes the date and time before each message in the file', async () => {
    saveLogs(file);
    console.log('a message');

    await vi.waitFor(() =>
      expect(read(file)).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z a message\n$/),
    );
  });

  it('keeps what is already in the file', async () => {
    writeFileSync(file, 'before the restart\n');

    saveLogs(file);
    console.log('after the restart');

    await vi.waitFor(() =>
      expect(read(file)).toMatch(/^before the restart\n\S+ after the restart\n$/),
    );
  });

  it('starts a new file each day and keeps 10 compressed old files', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    vi.setSystemTime(new Date('2026-01-01T12:00:00Z'));
    saveLogs(file);

    for (let day = 1; day <= 12; day++) {
      const message = new RegExp(`^\\S+ day ${day}\\.\n$`);
      console.log(`day ${day}.`);
      await vi.waitFor(() => expect(read(file)).toMatch(message));

      vi.advanceTimersByTime(ONE_DAY);
      await vi.waitFor(() => {
        expect(unzip(oldFile(day))).toMatch(message);
        expect(read(file)).toBe('');
      });
    }

    const lastTenDays = Array.from({ length: 10 }, (_, index) => oldFile(index + 3));
    await vi.waitFor(() =>
      expect(readdirSync(folder).filter((name) => name.endsWith('.gz'))).toEqual(lastTenDays),
    );
  });

  it('closes the file of the previous day after a restart', async () => {
    const yesterday = new Date(Date.now() - ONE_DAY);
    writeFileSync(file, 'yesterday\n');
    utimesSync(file, yesterday, yesterday);

    saveLogs(file);
    console.log('today');

    const day = yesterday.toISOString().slice(0, 10);
    await vi.waitFor(() => {
      expect(unzip(`front.log.${day}.0.gz`)).toBe('yesterday\n');
      expect(read(file)).toMatch(/^\S+ today\n$/);
    });
  });

  it('writes the error that stops the server to the file', () => {
    saveLogs(file);
    // What Node does just before it stops on an error that nothing caught.
    process.emit('uncaughtExceptionMonitor', new Error('a crash'), 'uncaughtException');

    // No waiting: once Node stops, nothing more is written.
    expect(read(file)).toMatch(/^\S+ Error: a crash\n/);
  });

  it('keeps the console working when the file cannot be written', async () => {
    // A file where a folder is expected: nobody can write there, not even root.
    const notAFolder = join(folder, 'not-a-folder');
    writeFileSync(notAFolder, '');

    saveLogs(join(notAFolder, 'front.log'));
    await vi.waitFor(() => expect(consoleOutput).toContain('not-a-folder'));

    console.log('still running');
    expect(consoleOutput).toContain('still running');
  });
});
