import { describe, expect, it } from 'vitest';

describe('fundação', () => {
  it('roda o Vitest no Node', () => {
    expect(typeof process.version).toBe('string');
  });
});
