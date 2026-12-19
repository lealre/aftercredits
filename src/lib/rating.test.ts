import { describe, expect, it } from 'vitest';
import { formatPublicRating } from './rating';

describe('formatPublicRating', () => {
  it('shows at most one decimal', () => {
    expect(formatPublicRating(7.702)).toBe('7.7');
    expect(formatPublicRating(6.95)).toBe('7');
    expect(formatPublicRating(8.2)).toBe('8.2');
  });

  it('keeps whole numbers as they are', () => {
    expect(formatPublicRating(9)).toBe('9');
    expect(formatPublicRating(0)).toBe('0');
  });
});
