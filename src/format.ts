export const DEFAULT_DECIMALS = 2;
export const MAX_DECIMALS = 10;

export type FormatOptions = {
  decimals?: number;
};

function validateDecimals(decimals: number): void {
  if (!Number.isInteger(decimals)) {
    throw new RangeError('decimals must be an integer');
  }
  if (decimals < 0 || decimals > MAX_DECIMALS) {
    throw new RangeError(`decimals must be between 0 and ${MAX_DECIMALS}`);
  }
}

function stripLeadingZeros(value: string): string {
  let index = 0;
  while (index < value.length - 1 && value[index] === '0') {
    index += 1;
  }
  return value.slice(index);
}

function groupThousands(value: string): string {
  const groups: string[] = [];
  let end = value.length;
  while (end > 3) {
    groups.unshift(value.slice(end - 3, end));
    end -= 3;
  }
  groups.unshift(value.slice(0, end));
  return groups.join(',');
}

function allZeros(value: string): boolean {
  for (const char of value) {
    if (char !== '0') {
      return false;
    }
  }
  return true;
}

function isZero(integerPart: string, fractionPart: string): boolean {
  return allZeros(integerPart) && allZeros(fractionPart);
}

function splitNumericText(raw: string): { sign: string; whole: string; fraction: string } {
  const text = raw.trim();
  if (text === '') {
    throw new RangeError(`invalid numeric text: ${raw}`);
  }

  let sign = '';
  let body = text;
  if (body[0] === '+' || body[0] === '-') {
    sign = body[0] === '-' ? '-' : '';
    body = body.slice(1);
  }
  if (body === '') {
    throw new RangeError(`invalid numeric text: ${raw}`);
  }

  const dot = body.indexOf('.');
  if (dot !== -1 && body.indexOf('.', dot + 1) !== -1) {
    throw new RangeError(`invalid numeric text: ${raw}`);
  }

  const whole = dot === -1 ? body : body.slice(0, dot);
  const fraction = dot === -1 ? '' : body.slice(dot + 1);
  if (whole === '' && fraction === '') {
    throw new RangeError(`invalid numeric text: ${raw}`);
  }

  for (const char of whole + fraction) {
    if (char < '0' || char > '9') {
      throw new RangeError(`invalid numeric text: ${raw}`);
    }
  }

  return { sign, whole, fraction };
}

function incrementDigits(integerPart: string, fractionPart: string): { integerPart: string; fractionPart: string } {
  const digits = `${integerPart}${fractionPart}`.split('');
  let index = digits.length - 1;
  while (index >= 0) {
    if (digits[index] !== '9') {
      digits[index] = String(Number(digits[index]) + 1);
      break;
    }
    digits[index] = '0';
    index -= 1;
  }
  if (index < 0) {
    digits.unshift('1');
  }
  const splitAt = digits.length - fractionPart.length;
  return {
    integerPart: stripLeadingZeros(digits.slice(0, splitAt).join('')),
    fractionPart: digits.slice(splitAt).join(''),
  };
}

export function formatNumericText(raw: string, decimals = DEFAULT_DECIMALS): string {
  validateDecimals(decimals);
  const { sign, whole, fraction } = splitNumericText(raw);

  let integerPart = stripLeadingZeros(whole === '' ? '0' : whole);
  let fractionPart = fraction.slice(0, decimals).padEnd(decimals, '0');

  if (fraction.length > decimals) {
    const nextDigit = fraction[decimals] ?? '0';
    if (nextDigit >= '5') {
      const rounded = incrementDigits(integerPart, fractionPart);
      integerPart = rounded.integerPart;
      fractionPart = rounded.fractionPart;
    }
  }

  const grouped = groupThousands(integerPart);
  const prefix = sign === '-' && !isZero(integerPart, fractionPart) ? '-' : '';
  return decimals === 0 ? `${prefix}${grouped}` : `${prefix}${grouped}.${fractionPart}`;
}

export function formatNumber(value: number, decimals = DEFAULT_DECIMALS): string {
  validateDecimals(decimals);
  if (!Number.isFinite(value)) {
    throw new RangeError('value must be finite');
  }
  const fixed = value.toFixed(decimals);
  if (fixed.includes('e') || fixed.includes('E')) {
    throw new RangeError('value is too large to format safely');
  }
  return formatNumericText(fixed, decimals);
}
