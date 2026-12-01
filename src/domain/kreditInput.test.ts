import { describe, expect, it } from 'vitest';
import { kreditFromText, kreditToText, sanitizeKredit } from './kreditInput';

describe('sanitizeKredit', () => {
  it('keeps a trailing separator so decimals can be typed', () => {
    expect(sanitizeKredit('0,')).toBe('0,');
    expect(sanitizeKredit('0.')).toBe('0,');
  });
  it('accepts comma and dot and shows a comma', () => {
    expect(sanitizeKredit('0.05')).toBe('0,05');
    expect(sanitizeKredit('0,05')).toBe('0,05');
  });
  it('allows only one separator and drops other characters', () => {
    expect(sanitizeKredit('1,2,3')).toBe('1,23');
    expect(sanitizeKredit('a1b,0c')).toBe('1,0');
    expect(sanitizeKredit('-5')).toBe('5');
  });
});

describe('kreditFromText', () => {
  it('parses values below one', () => {
    expect(kreditFromText('0,1')).toBe(0.1);
    expect(kreditFromText('0,05')).toBe(0.05);
    expect(kreditFromText('0,02')).toBe(0.02);
  });
  it('treats an empty or separator-only text as unset', () => {
    expect(kreditFromText('')).toBeNull();
    expect(kreditFromText(',')).toBeNull();
  });
  it('treats a trailing separator as the whole number', () => {
    expect(kreditFromText('1,')).toBe(1);
    expect(kreditFromText('0,')).toBe(0);
  });
});

describe('kreditToText', () => {
  it('formats with a comma', () => {
    expect(kreditToText(0.1)).toBe('0,1');
    expect(kreditToText(1)).toBe('1');
    expect(kreditToText(null)).toBe('');
    expect(kreditToText(undefined)).toBe('');
  });
});
