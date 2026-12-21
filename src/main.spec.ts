describe('main', () => {
  let root: HTMLElement;

  beforeEach(() => {
    root = document.createElement('app-root');
    document.body.appendChild(root);
  });

  afterEach(() => root.remove());

  it('should start the application in app-root', async () => {
    await import('./main');

    await vi.waitFor(() => expect(root.querySelector('h2')?.textContent).toBe('HTTP Test'));
  });
});
