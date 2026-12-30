import { appendFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { inspect } from 'node:util';
import { createStream } from 'rotating-file-stream';

/**
 * Saves everything the server writes to the console in a file too, with a new file each day.
 * Without a file, as on a developer's computer, the logs only go to the console.
 * If the file can't be written, the server keeps running and says it in the console.
 */
export function saveLogs(file: string | undefined): void {
  if (!file) {
    return;
  }

  const withDate = (message: string) => `${new Date().toISOString()} ${message}`;
  const name = basename(file);
  const stream = createStream(
    (old) => (old ? `${name}.${old.time.toISOString().slice(0, 10)}.${old.index}.gz` : name),
    {
      path: dirname(file),
      interval: '1d',
      intervalUTC: true,
      // Old files are named after the day of their logs, not the day after.
      intervalBoundary: true,
      // A file left by a previous day is closed when the server starts again.
      initialRotation: true,
      maxFiles: 10,
      compress: 'gzip',
    },
  );

  const outputs = [process.stdout, process.stderr].map((output) => ({
    output,
    write: output.write,
  }));

  for (const { output, write } of outputs) {
    output.write = ((text: string | Uint8Array, ...others: []) => {
      const message = typeof text === 'string' ? text : Buffer.from(text).toString();
      stream.write(withDate(message));
      return write.call(output, text, ...others);
    }) as typeof output.write;
  }

  // Node shows the error that stops the server without going through process.stderr,
  // and stops right after: the stream wouldn't have the time to write it.
  const saveCrash = (error: Error) => {
    try {
      appendFileSync(file, withDate(`${inspect(error)}\n`));
    } catch {
      // The file can't be written: Node still shows the error in the console.
    }
  };
  process.on('uncaughtExceptionMonitor', saveCrash);

  stream.on('error', (error) => {
    // Back to the console alone, or this message would go to the broken file again.
    for (const { output, write } of outputs) {
      output.write = write;
    }
    console.error(`Logs are no longer saved in ${file}:`, error);
  });
}
