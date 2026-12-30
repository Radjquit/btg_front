import { Console } from 'node:console';
import { Writable } from 'node:stream';
import { setLogLevel } from './log-level';

describe('setLogLevel', () => {
  let output: string;

  beforeEach(() => {
    output = '';
    const keepOutput = new Writable({
      write(text, _encoding, done) {
        output += text;
        done();
      },
    });
    // A new console for each test: setLogLevel changes it.
    vi.stubGlobal('console', new Console(keepOutput));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function shownMessages(): string[] {
    output = '';
    console.debug('debug');
    console.info('info');
    console.log('log');
    console.warn('warn');
    console.error('error');
    return output.trim().split('\n');
  }

  it.each([
    ['debug', ['debug', 'info', 'log', 'warn', 'error']],
    ['info', ['info', 'log', 'warn', 'error']],
    ['warn', ['warn', 'error']],
    ['error', ['error']],
  ])('hides the messages below %s', (level, expected) => {
    setLogLevel(level);

    expect(output).toBe('');
    expect(shownMessages()).toEqual(expected);
  });

  it.each([undefined, ''])('uses info without a level (%j)', (level) => {
    setLogLevel(level);

    expect(output).toBe('');
    expect(shownMessages()).toEqual(['info', 'log', 'warn', 'error']);
  });

  it('accepts capital letters', () => {
    setLogLevel('ERROR');

    expect(output).toBe('');
    expect(shownMessages()).toEqual(['error']);
  });

  it('uses info with an unknown level, and warns once with the accepted ones', () => {
    setLogLevel('verbose');

    expect(output.trim().split('\n')).toHaveLength(1);
    expect(output).toContain('verbose');
    expect(output).toContain('debug, info, warn, error');
    expect(shownMessages()).toEqual(['info', 'log', 'warn', 'error']);
  });
});
