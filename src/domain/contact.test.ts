import { mailtoLink, whatsAppLink } from './contact';

describe('contact links', () => {
  it('opens WhatsApp with the Brazilian number in digits', () => {
    expect(whatsAppLink('(31) 98765-4321')).toBe('https://wa.me/5531987654321');
    expect(whatsAppLink('+55 21 99111-2233')).toBe('https://wa.me/5521991112233');
  });

  it('does not build a WhatsApp link from text that is not a phone', () => {
    expect(whatsAppLink('')).toBeNull();
    expect(whatsAppLink('12345')).toBeNull();
  });

  it('builds a mailto link only for a valid address', () => {
    expect(mailtoLink('ana@exemplo.com.br', 'Sua encomenda')).toBe(
      'mailto:ana@exemplo.com.br?subject=Sua%20encomenda',
    );
    expect(mailtoLink('javascript:alert(1)', 'x')).toBeNull();
  });
});
