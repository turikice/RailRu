// Keep email text tied to its mailto destination, independently of phone updates.
document.querySelectorAll('[data-contact="email"][href^="mailto:"]').forEach(link => {
  link.textContent = link.getAttribute('href').slice(7);
});
if (location.protocol !== 'file:') {
  fetch('/api/contacts', {cache: 'no-store'})
    .then(response => {
      if (!response.ok) throw new Error('Contacts unavailable');
      return response.json();
    })
    .then(({content}) => {
      const english = document.documentElement.lang === 'en';
      const set = (selector, value) => {
        if (typeof value !== 'string') return;
        document.querySelectorAll(selector).forEach(el => { el.textContent = value; });
      };
      const localized = key => content[english ? `${key}En` : key];
      set('[data-contact="title"]', localized('title'));
      set('[data-contact="description"]', localized('description'));
      const officeAddress = localized('officeAddress');
      const singleLineAddress = officeAddress?.replace(/,?\s*\r?\n\s*/g, ', ');
      set('[data-contact="officeAddress"]', singleLineAddress);
      set('.site-footer__address address', officeAddress);
      set('[data-contact="legalAddress"]', localized('legalAddress'));
      set('[data-contact="companyName"]', localized('companyName'));
      set('[data-contact="inn"]', `${english ? 'Tax ID (INN)' : 'ИНН'} ${content.inn}`);
      set('[data-contact="ogrn"]', `${english ? 'Registration number (OGRN)' : 'ОГРН'} ${content.ogrn}`);
      set('[data-contact="legalInfo"]', english
        ? `${content.companyNameEn || 'RailRu Limited Liability Company'}\nTax ID (INN) ${content.inn}\nTax registration code (KPP) ${content.kpp}\nRegistration number (OGRN) ${content.ogrn}`
        : `${content.companyName}\nИНН ${content.inn}\nКПП ${content.kpp}\nОГРН ${content.ogrn}`);
      set('[data-contact="phone"]', content.phone);
      document.querySelectorAll('a[href^="tel:"]').forEach(el => { el.href = `tel:${content.phone.replace(/[^+\d]/g, '')}`; });
      const map = document.querySelector('.contacts-map iframe');
      if (map && content.mapCoordinates) {
        const [lat, lon] = content.mapCoordinates.split(',').map(Number);
        if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
        const params = new URLSearchParams({
          bbox: [lon - .012, lat - .006, lon + .012, lat + .006].join(','),
          layer: 'mapnik',
          marker: [lat, lon].join(','),
        });
        map.src = `https://www.openstreetmap.org/export/embed.html?${params}`;
        map.title = `${english ? 'RailRu office' : 'Расположение офиса RailRu'}: ${singleLineAddress}`;
        document.querySelector('.contacts-map__link').href = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`;
      }
    })
    .catch(() => { /* Keep the original contact details when the content service is unavailable. */ });
}
