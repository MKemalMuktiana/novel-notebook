import { describe, expect, it } from 'vitest';
import { THEMES, getThemeById } from '../themes/themes';
import { countWords, formatDuration } from './format';

describe('countWords', () => {
  it('returns 0 for empty or whitespace strings', () => {
    expect(countWords('')).toBe(0);
    expect(countWords('   \n\t  ')).toBe(0);
  });

  it('counts whitespace-separated markdown words accurately', () => {
    expect(countWords('# Bab 1\n\nIni adalah **draf** pertama.')).toBe(7);
  });
});

describe('formatDuration', () => {
  it('formats seconds, minutes, and hours cleanly', () => {
    expect(formatDuration(0)).toBe('0 dtk');
    expect(formatDuration(45)).toBe('45 dtk');
    expect(formatDuration(125)).toBe('2 mnt 5 dtk');
    expect(formatDuration(3660)).toBe('1 jam 1 mnt');
  });
});

describe('themes', () => {
  it('includes Putih Biru default and A11y color blind safe themes with exact colors', () => {
    const defaultTheme = getThemeById('putih-biru');
    expect(defaultTheme.colors.bg).toBe('#FFFFFF');
    expect(defaultTheme.colors.accent).toBe('#2563EB');

    const a11yTheme = getThemeById('a11y');
    expect(a11yTheme.colors.bg).toBe('#FFFFFF');
    expect(a11yTheme.colors.text).toBe('#111111');
    expect(a11yTheme.colors.accent).toBe('#0053D6');
    expect(a11yTheme.colors.textSecondary).toBe('#444444');
    expect(a11yTheme.colors.border).toBe('#CCCCCC');

    expect(THEMES.length).toBe(10);
  });
});
