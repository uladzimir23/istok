export const SITE = {
  url: process.env.SITE_URL || "https://istokmebel.by",
  name: "Исток-мебель",
  legal: "ООО «Элис»",
  unp: "500320745",
  phone: "+375 29 587-34-40",
  phoneLabel: "Кресла",
  phoneAlt: "+375 44 594-70-46",
  phoneAltLabel: "Мебель",
  email: "istok-mebel@mail.ru",
  telegram: "https://t.me/fomz1",
  viber: "viber://add?number=80293037755",
  instagram: "https://instagram.com/istok_etg",
  instagramMebel: "https://www.instagram.com/istokmebel",
  address: {
    streetAddress: "ул. Зелёная, д. 31",
    addressLocality: "Березино",
    addressRegion: "Минская область",
    postalCode: "223311",
    addressCountry: "BY",
  },
  legalAddress: {
    streetAddress: "д. Зарудичи",
    addressLocality: "Сморгонский р-н",
    addressRegion: "Гродненская область",
    postalCode: "231001",
    addressCountry: "BY",
  },
} as const;

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE.name,
    legalName: SITE.legal,
    url: SITE.url,
    telephone: [SITE.phone, SITE.phoneAlt],
    email: SITE.email,
    sameAs: [SITE.telegram],
    address: {
      "@type": "PostalAddress",
      ...SITE.address,
    },
  };
}
