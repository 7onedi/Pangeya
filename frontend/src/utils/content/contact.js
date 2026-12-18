// Контакти бувають у двох форматах: новий (списки emails/phones/addresses) і старий
// (по одному email, phone, address). Завжди повертаємо новий, щоб сайт і адмінка не залежали від того,
// чи вже зберігали контакти після переходу на списки.
const clean = (list) => list.map((v) => (typeof v === 'string' ? v.trim() : v)).filter(Boolean);

export const normalizeContact = (contact) => {
  const c = contact || {};
  const emails = Array.isArray(c.emails) ? c.emails : c.email ? [c.email] : [];
  const phones = Array.isArray(c.phones) ? c.phones : c.phone ? [c.phone] : [];
  const addresses = Array.isArray(c.addresses) ? c.addresses : c.address ? [c.address] : [];
  return {
    emails: clean(emails),
    phones: clean(phones),
    addresses: addresses
      .map((a) => ({ uk: String(a?.uk ?? '').trim(), en: String(a?.en ?? '').trim() }))
      .filter((a) => a.uk || a.en),
  };
};
