import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { formatNumericText, MAX_DECIMALS } from './format.ts';

export type CliIO = {
  out: (line: string) => void;
  err: (line: string) => void;
};

const defaultIO: CliIO = {
  out: (line) => console.log(line),
  err: (line) => console.error(line),
};

function usage(): string {
  return [
    'Usage: numfmt <number> [--decimals N]',
    '',
    'Options:',
    '  -d, --decimals N  Decimal places to keep (0-10, default 2)',
    '  -h, --help        Show this help text',
  ].join('\n');
}

export function run(argv: string[], io: CliIO = defaultIO): number {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        decimals: { type: 'string', short: 'd', default: '2' },
        help: { type: 'boolean', short: 'h', default: false },
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'invalid arguments';
    io.err(`numfmt: ${message}`);
    return 2;
  }

  const { values, positionals } = parsed;
  if (values.help) {
    io.out(usage());
    return 0;
  }

  const input = positionals[0];
  if (positionals.length !== 1 || input === undefined) {
    io.err('numfmt: expected exactly one number');
    return 2;
  }

  const decimals = Number(values.decimals);
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > MAX_DECIMALS) {
    io.err(`numfmt: decimals must be an integer between 0 and ${MAX_DECIMALS}`);
    return 2;
  }

  try {
    io.out(formatNumericText(input, decimals));
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'invalid number';
    io.err(`numfmt: ${message}`);
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = run(process.argv.slice(2));
}
