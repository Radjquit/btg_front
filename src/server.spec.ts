import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';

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
