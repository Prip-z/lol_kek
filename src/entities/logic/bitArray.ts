import { cryptoRandomInt } from '@/shared/lib/random';
import { ValidationError } from './error';

export type BitOperation =
  | 'set1'
  | 'set0'
  | 'union'
  | 'difference'
  | 'intersection'
  | 'symDiff';

const ROMAN_VALUES: Record<string, number> = {
  I: 1,
  V: 5,
  X: 10,
  L: 50,
  C: 100,
};

function intToRoman(num: number): string {
  const table: [number, string][] = [
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let rest = num;
  let res = '';
  for (const [val, sym] of table) {
    while (rest >= val) {
      res += sym;
      rest -= val;
    }
  }
  return res;
}

export function parseRomanBytes(raw: string): number {
  const normalized = raw.trim().toUpperCase();
  if (!normalized) {
    throw new ValidationError('Ты забыл ввести количество байт римскими цифрами (например: I, II, IV)');
  }
  if (!/^[IVXLC]+$/.test(normalized)) {
    throw new ValidationError('Тут принимаются только римские цифры (I, V, X), арабские — харам');
  }

  let total = 0;
  for (let i = 0; i < normalized.length; i++) {
    const curr = ROMAN_VALUES[normalized[i]];
    const next = ROMAN_VALUES[normalized[i + 1]] ?? 0;
    total += curr < next ? -curr : curr;
  }

  if (total < 1 || total > 16 || intToRoman(total) !== normalized) {
    throw new ValidationError(
      `Кривая римская цифра "${normalized}". Допустимо от I (1 байт) до XVI (16 байт).`,
    );
  }

  return total;
}

export function generateRandomBitArray(bytesCount: number): number[] {
  if (!Number.isInteger(bytesCount) || bytesCount < 1) {
    throw new ValidationError('Количество байт должно быть целым числом >= 1');
  }
  const bitLength = bytesCount * 8;
  return Array.from({ length: bitLength }, () => cryptoRandomInt(2));
}

export function formatBitArray(bits: number[]): string {
  return `BitArray = [${bits.join(', ')}]`;
}

export function parseUserBitArray(raw: string, expectedLength: number): number[] {
  const cleaned = raw.replace(/[\s,[\]]/g, '');
  if (!cleaned) {
    throw new ValidationError('Введи вторую битовую шкалу руками!');
  }
  if (!/^[01]+$/.test(cleaned)) {
    throw new ValidationError('Во второй шкале могут быть только 0 и 1 (ну и пробелы/запятые для вида)');
  }
  if (cleaned.length !== expectedLength) {
    throw new ValidationError(
      `Длина второй шкалы (${cleaned.length} бит) не совпадает с первой (${expectedLength} бит = ${expectedLength / 8} байт)`,
    );
  }
  return cleaned.split('').map(Number);
}

export function setBitAt(bits: number[], indexRaw: string, value: 0 | 1): number[] {
  if (bits.length === 0) {
    throw new ValidationError('Сначала сгенерируй первую шкалу!');
  }
  const index = Number(indexRaw.trim());
  if (!Number.isInteger(index) || index < 0 || index >= bits.length) {
    throw new ValidationError(`Индекс бита должен быть целым числом от 0 до ${bits.length - 1}`);
  }
  const next = [...bits];
  next[index] = value;
  return next;
}

export function applyBinaryBitOp(
  first: number[],
  second: number[],
  op: 'union' | 'difference' | 'intersection' | 'symDiff',
): number[] {
  if (first.length === 0) {
    throw new ValidationError('Сначала сгенерируй первую шкалу!');
  }
  if (first.length !== second.length) {
    throw new ValidationError('Размеры шкал не совпадают');
  }

  return first.map((a, i) => {
    const b = second[i];
    switch (op) {
      case 'union':
        return a | b;
      case 'difference':
        return a & (b ^ 1);
      case 'intersection':
        return a & b;
      case 'symDiff':
        return a ^ b;
    }
  });
}