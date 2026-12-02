import { describe, expect, it } from '@jest/globals';

import { handleProblem, normalizeHandle, suggestHandle } from './handle';

describe('normalizeHandle', () => {
  it('drops the @, spaces and capitals', () => {
    expect(normalizeHandle(' @Ada.O ')).toBe('ada.o');
  });
});

describe('handleProblem', () => {
  it('accepts a good handle', () => {
    expect(handleProblem('ada_obi')).toBeNull();
    expect(handleProblem('@Tobi99')).toBeNull();
  });
  it('explains what is wrong', () => {
    expect(handleProblem('ab')).toBe('At least 3 characters');
    expect(handleProblem('a'.repeat(21))).toBe('20 characters at most');
    expect(handleProblem('ada obi')).toBe('Letters, numbers, “_” and “.” only');
    expect(handleProblem('.ada')).toBe('Can’t start or end with “_” or “.”');
  });
});

describe('suggestHandle', () => {
  it('turns a name into a handle', () => {
    expect(suggestHandle('Ada Obi')).toBe('ada.obi');
    expect(suggestHandle('Chídí  Èze!')).toBe('chidi.eze');
  });
  it('gives up on very short names', () => {
    expect(suggestHandle('Al')).toBe('');
  });
});
