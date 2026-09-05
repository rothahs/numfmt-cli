import { parseArgs } from 'node:util';
import { formatNumericText } from './format.ts';

export function run(argv: string[]): number {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      decimals: { type: 'string', short: 'd', default: '2' },
    },
  });
  const input = positionals[0];
  if (positionals.length !== 1 || input === undefined) {
    console.error('numfmt: expected exactly one number');
    return 2;
  }
  const decimals = Number(values.decimals);
  console.log(formatNumericText(input, decimals));
  return 0;
}

process.exitCode = run(process.argv.slice(2));
