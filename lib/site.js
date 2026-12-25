// One place for everything that changes. Edit here, not in the page files.
export const site = {
  name: 'Medicine Park Vacation',
  url: 'https://medicineparkvacation.com',
  phone: '+1 405-470-9361',
  phoneDisplay: '(405) 470-9361',
  // Text is preferred over calls — the sms: link opens the user's SMS app
  // instead of the dialer. Digits-only E.164 form is the safest across devices.
  smsHref: 'sms:+14054709361',
  address: {
    street: '405 E Lake Dr',
    city: 'Medicine Park',
    state: 'OK',
    zip: '73557',
  },
  bookingUrl: 'https://v2.reservationkey.com/45453/reserve/s|||2',
  social: {
    facebook: 'https://web.facebook.com/medicineparkvacation/',
    instagram: 'https://www.instagram.com/medicineparkvacation/',
  },
};

// Rates are typed by hand here, the same as they were in WordPress.
// Change a number, save, and the site updates everywhere it appears.
// Red Cabin is not currently operational, so it's omitted here — that keeps
// it out of the home-page grid and off the booking surfaces. The /red-cabin/
// page stays live for SEO (it's indexed by Google); see content/red-cabin.md.
export const cabins = [
  { slug: 'mountainview-lake-inn', name: 'Mountainview Lake Inn', rate: 249 },
  { slug: 'tosans-cottage',        name: "Tosan's Cottage",       rate: 220 },
  { slug: 'alys-oasis',            name: "Aly's Oasis",           rate: 220 },
];
