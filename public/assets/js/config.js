/* ============================================================
   NIRIKSHA DIAGNOSTICS — owner configuration
   Edit ONLY this file to rebrand the theme: name, WhatsApp number,
   contact details, collection fees and storage keys.
   Every other script reads these values through CONFIG.
   ============================================================ */
const CONFIG = {
  brand: {
    name: "Niriksha Diagnostics",
    short: "Niriksha",
    bangla: "নিরীক্ষা",
    tagline: "Accurate reports, at your door",
    city: "Dhaka"
  },

  /* Reference IDs look like LB-241223-7KQ2 */
  refPrefix: "LB",

  /* WhatsApp: international format, digits only (no +, spaces or dashes) */
  whatsappNumber: "8801700000000",
  whatsappHello: "Assalamu alaikum, I would like to ask about a home sample collection.",

  currency: "৳",

  contact: {
    phone: "01700-000000",
    phoneIntl: "+8801700000000",
    hotline: "09600-000000",
    email: "care@niriksha.example",
    address: "House 27, Road 8, Dhanmondi, Dhaka 1205",
    labHours: "Lab: Sat–Thu 7:00 am – 9:00 pm · Fri 8:00 am – 1:00 pm",
    collectionHours: "Home collection: every day, 6:30 am – 6:00 pm",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Road+8+Dhanmondi+Dhaka"
  },

  social: {
    facebook: "#",
    instagram: "#",
    youtube: "#",
    linkedin: "#"
  },

  /* Home sample collection */
  collection: {
    feeInsideCity: 150,     /* areas with zone "inner" in data.js */
    feeOuterZone: 250,      /* areas with zone "outer" in data.js */
    freeAbove: 3000,        /* tests total at or above this = free collection */
    maxAdvanceDays: 7,      /* how many days ahead the slot picker shows */
    sameDayLeadHours: 2     /* a same-day window closes this many hours before it starts */
  },

  /* Shown on the success screen and in the WhatsApp message */
  reportDelivery: "PDF on WhatsApp and email; printed copy on request",

  storageKeys: {
    tests: "lb.tests.v1",
    patient: "lb.patient.v1",
    theme: "lb.theme.v1",
    lastBooking: "lb.booking.v1",
    tip: "lb.tip.v1"
  }
};

window.CONFIG = CONFIG;
