import { isEmailAddress } from './email';

describe('e-mail address', () => {
  it.each(['atelie@panoepapel.com.br', 'maria.silva+festa@gmail.com'])('accepts %s', (address) => {
    expect(isEmailAddress(address)).toBe(true);
  });

  it.each([
    'atelie',
    'atelie@',
    '@panoepapel.com.br',
    'atelie@panoepapel',
    'ate lie@panoepapel.com',
    'a@b..com',
  ])('rejects %s', (address) => {
    expect(isEmailAddress(address)).toBe(false);
  });
});
