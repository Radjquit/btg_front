const LEVELS = ['debug', 'info', 'warn', 'error'];

/**
 * Hides the console messages below a level: `debug`, `info`, `warn` or `error`.
 * `console.log` counts as `info`. Without a level, or with an unknown one, the level is `info`.
 */
export function setLogLevel(level: string | undefined): void {
  const wanted = level?.toLowerCase() || 'info';
  const known = LEVELS.includes(wanted);
  const position = LEVELS.indexOf(known ? wanted : 'info');
  const hide = () => undefined;

  if (position > LEVELS.indexOf('debug')) {
    console.debug = hide;
  }
  if (position > LEVELS.indexOf('info')) {
    console.info = hide;
    console.log = hide;
  }
  if (position > LEVELS.indexOf('warn')) {
    console.warn = hide;
  }

  if (!known) {
    console.warn(`Unknown log level "${level}", using info. Accepted: ${LEVELS.join(', ')}.`);
  }
}
