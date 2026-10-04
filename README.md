# numfmt-cli

A locale-independent number formatter for CLI use. It inserts comma thousands separators and rounds to a requested number of decimal places.

```sh
node --experimental-strip-types src/cli.ts 1234567.891 --decimals 2
```

Output: `1,234,567.89`

Run tests with `node --experimental-strip-types --test tests/*.test.ts`.
