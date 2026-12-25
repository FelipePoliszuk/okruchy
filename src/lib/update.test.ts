import { describe, expect, it, vi } from 'vitest';

vi.mock('react-native', () => ({ Platform: { OS: 'android' } }));
vi.mock('expo-application', () => ({ nativeApplicationVersion: '1.12' }));

import { isNewer } from './update';

describe('isNewer', () => {
  it('compara número por número, con o sin "v"', () => {
    expect(isNewer('v1.13', '1.12')).toBe(true);
    expect(isNewer('v1.12', '1.9')).toBe(true);
    expect(isNewer('v2.0', '1.40')).toBe(true);
    expect(isNewer('v1.12', '1.0.0')).toBe(true);
  });

  it('no avisa si es la misma, una más vieja o algo que no es una versión', () => {
    expect(isNewer('v1.12', '1.12')).toBe(false);
    expect(isNewer('v1.12', '1.12.0')).toBe(false);
    expect(isNewer('v1.12', '1.13')).toBe(false);
    // En Expo Go la versión instalada es la de Expo Go.
    expect(isNewer('v1.12', '58.0.3')).toBe(false);
    expect(isNewer('beta', '1.12')).toBe(false);
  });
});
