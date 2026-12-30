import { createServer, Server, type RequestListener } from 'node:http';
import type { AddressInfo } from 'node:net';
import { Console } from 'node:console';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const handleMock = vi.fn();

describe('healthcheck endpoint', () => {
  let server: Server;
  let baseUrl: string;
  let reqHandler: RequestListener & Record<string, unknown>;

  beforeAll(async () => {
    // The real AngularNodeAppEngine needs the SSR build manifest, which does not exist in unit tests.
    // vi.doMock is not hoisted, so it must run before the dynamic import of ./server below.
    // (vi.mock would warn: the Angular test builder wraps spec files in a function.)
    vi.doMock('@angular/ssr/node', () => ({
      AngularNodeAppEngine: class {
        handle = handleMock;
      },
      createNodeRequestHandler: (handler: Record<string, unknown>) => {
        handler['__ng_node_request_handler__'] = true;
        return handler;
      },
      isMainModule: () => false,
      writeResponseToNodeResponse: vi.fn(),
    }));

    ({ reqHandler } = (await import('./server')) as unknown as {
      reqHandler: RequestListener & Record<string, unknown>;
    });
    server = createServer(reqHandler);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  });

  beforeEach(() => {
    handleMock.mockReset();
    handleMock.mockResolvedValue(null);
  });

  describe('GET /health', () => {
    it('responds with 200 and { status: "ok" }', async () => {
      const response = await fetch(`${baseUrl}/health`);

      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('application/json');
      expect(await response.json()).toEqual({ status: 'ok' });
    });

    it('does not hand the request to the Angular engine', async () => {
      await fetch(`${baseUrl}/health`);

      expect(handleMock).not.toHaveBeenCalled();
    });

    it('ignores the query string', async () => {
      const response = await fetch(`${baseUrl}/health?probe=liveness`);

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ status: 'ok' });
    });
  });

  it('only answers GET on /health and passes other methods on to Angular', async () => {
    const response = await fetch(`${baseUrl}/health`, { method: 'POST' });

    expect(handleMock).toHaveBeenCalledTimes(1);
    expect(response.status).toBe(404);
  });
});

describe('log file', () => {
  const originalStdoutWrite = process.stdout.write;
  const originalStderrWrite = process.stderr.write;
  let folder: string;
  let file: string;

  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'server-logs-'));
    file = join(folder, 'front.log');
    vi.stubEnv('LOG_FILE', file);
    vi.stubEnv('PORT', '0');
    // The console of Vitest doesn't write to process.stdout, unlike the one of the server.
    vi.stubGlobal('console', new Console(process.stdout, process.stderr));
    vi.resetModules();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    process.stdout.write = originalStdoutWrite;
    process.stderr.write = originalStderrWrite;
    rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  });

  async function importServer(isMainModule: boolean): Promise<void> {
    vi.doMock('@angular/ssr/node', () => ({
      AngularNodeAppEngine: class {},
      createNodeRequestHandler: (handler: unknown) => handler,
      isMainModule: () => isMainModule,
      writeResponseToNodeResponse: vi.fn(),
    }));
    await import('./server');
  }

  it('is written once the server starts', async () => {
    const listen = vi.spyOn(Server.prototype, 'listen');

    await importServer(true);

    try {
      await vi.waitFor(() =>
        expect(readFileSync(file, 'utf8').match(/server listening/g)).toHaveLength(1),
      );
    } finally {
      listen.mock.results.forEach(({ value }) => (value as Server).close());
    }
  });

  it('only contains the messages of the chosen level', async () => {
    vi.stubEnv('LOG_LEVEL', 'error');
    const listen = vi.spyOn(Server.prototype, 'listen');

    await importServer(true);

    const server = listen.mock.results[0].value as Server;
    try {
      await vi.waitFor(() => expect(server.listening).toBe(true));
      console.error('an error');
      await vi.waitFor(() => expect(readFileSync(file, 'utf8')).toContain('an error'));
      expect(readFileSync(file, 'utf8')).not.toContain('server listening');
    } finally {
      server.close();
    }
  });

  it('is not created when the server is only imported', async () => {
    const stdoutWrite = process.stdout.write;

    await importServer(false);

    expect(process.stdout.write).toBe(stdoutWrite);
    expect(existsSync(file)).toBe(false);
  });
});
