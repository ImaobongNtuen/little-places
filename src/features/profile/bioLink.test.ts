import { describe, expect, it } from '@jest/globals';

import { displayBioLink, normalizeBioLink } from './bioLink';

describe('normalizeBioLink', () => {
  it('adds https to a bare address', () => {
    expect(normalizeBioLink('instagram.com/ada')).toBe('https://instagram.com/ada');
  });

  it('upgrades http to https', () => {
    expect(normalizeBioLink('http://ada.dev')).toBe('https://ada.dev/');
  });

  it('refuses anything that is not a web address', () => {
    expect(normalizeBioLink('javascript:alert(1)')).toBeNull();
    expect(normalizeBioLink('tel:0800')).toBeNull();
    expect(normalizeBioLink('just some words')).toBeNull();
    expect(normalizeBioLink('localhost')).toBeNull();
    expect(normalizeBioLink('')).toBeNull();
  });
});

describe('displayBioLink', () => {
  it('shows a short, friendly version', () => {
    expect(displayBioLink('https://www.ada.dev/')).toBe('ada.dev');
    expect(displayBioLink('https://instagram.com/ada')).toBe('instagram.com/ada');
  });
});
