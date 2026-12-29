import { PRICE_FAQ_LD, SPA_FAQ_LD } from "./price-data.js";
import { BRANCHES, branchFaq } from "./branches.js";
// Structured data (schema.org) describing Jaji's as a business, for Google.
// Salon details checked against each salon's Google Maps listing (Oct 2026).
export const SITE = "https://www.jajisinnovation.com";
const LOGO = `${SITE}/logo.png`;

const daily = (opens, closes) => [
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens,
    closes,
  },
];

export const ORGANIZATION = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE}/#organization`,
  name: "Jaji's Innovation Pvt. Ltd.",
  alternateName: ["Jaji's", "Jajis", "Jajis Innovation", "Jaji's Group"],
  url: SITE,
  logo: LOGO,
  foundingDate: "2002",
  founder: { "@type": "Person", name: "Dr. Jajimole K" },
  email: "jajisinnovation@gmail.com",
  telephone: "+91 97440 12345",
  address: { "@type": "PostalAddress", addressLocality: "Kollam", addressRegion: "Kerala", addressCountry: "IN" },
  sameAs: [
    "https://www.instagram.com/jajisgroup",
    "https://www.facebook.com/share/1DPhDM11zx/",
    "https://youtube.com/@jajisunil",
  ],
};

export const WEBSITE = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  url: SITE,
  name: "Jaji's Innovation",
  publisher: { "@id": `${SITE}/#organization` },
};

const SALONS = [
  ["rp-mall-kollam", "Jaji's Innovation Unisex Beauty Salon & Bride/Groom Makeover Studio – RP Mall, Kollam", "4th Floor, RP Mall, Taluk Kachery", "Kollam", "691001", "+91 98479 48242", 8.889425, 76.585812, "10:00", "21:00"],
  ["polayathodu-kollam", "Jaji's Express Family Salon & Bride/Groom Lounge – Polayathodu, Kollam", "1st Floor, Narayaneeyam, Near KFC, Polayathodu", "Kollam", "691021", "+91 97440 12345", 8.8792292, 76.6071918, "09:00", "21:00"],
  ["karunagappally", "Jaji's Innovation Unisex Beauty Salon – Karunagappally", "2nd Floor, KC Center, Opp. Boys Higher Secondary School, Near KSRTC Bus Stand", "Karunagappally", "690518", "+91 88933 88090", 9.0592921, 76.5358352, "10:00", "21:00"],
  ["sasthamcotta", "Jaji's Innovation Unisex Beauty Salon & Bridal Makeup Studio – Sasthamcotta", "Vijaya Tower, Adhikadu Junction, Chavara–Sasthamcotta Road", "Sasthamcotta", "690521", "+91 94477 19988", 9.0294422, 76.6120031, "10:00", "20:00"],
  ["paravur", "Jaji's Innovation Unisex Beauty Salon & Bridal Makeup Studio – Paravur", "Kottuvankonam", "Paravur", "691301", "+91 97440 12345", 8.8121822, 76.687411, "10:00", "21:00"],
  ["vazhuthacaud-trivandrum", "Jaji's Innovation Unisex Beauty Salon & Bridal Makeup Studio – Vazhuthacaud, Trivandrum", "Ground Floor, KEK Tower, Opposite Trivandrum Club, Nandavanam, Vazhuthacaud", "Thiruvananthapuram", "695014", "+91 92072 09207", 8.5060777, 76.9611105, "10:00", "21:00"],
];

const BRANCH_URL = {
  "rp-mall-kollam": "/rp-mall-kollam",
  "polayathodu-kollam": "/polayathodu",
  karunagappally: "/karunagappally",
  sasthamcotta: "/sasthamcotta",
  paravur: "/paravur",
  "vazhuthacaud-trivandrum": "/trivandrum",
};

// Other names a salon goes by (e.g. its Google Maps listing name).
const SALON_ALT = {
  "rp-mall-kollam": ["Jaji's Innovation Unisex Beauty Salon / Bride and Groom Makeover Studio, Kollam", "Jaji's RP Mall", "Jaji's RP Mall Kollam"],
  karunagappally: ["Jaji's Innovation Unisex Beauty Salon, Karunagappally", "Jaji's Karunagappally"],
  "polayathodu-kollam": ["Jaji's Innovation Unisex Beauty Salon & Bridal / Groom Makeover Studio, Polayathodu", "Jaji's Express Polayathodu", "Jaji's Polayathodu"],
};

export const SALON_LD = SALONS.map(([slug, name, street, city, pin, phone, lat, lng, opens, closes]) => ({
  "@context": "https://schema.org",
  "@type": ["HairSalon", "BeautySalon"],
  "@id": `${SITE}/salons#${slug}`,
  name,
  ...(SALON_ALT[slug] && { alternateName: SALON_ALT[slug] }),
  url: `${SITE}${BRANCH_URL[slug]}`,
  image: LOGO,
  telephone: phone,
  priceRange: "₹₹",
  address: {
    "@type": "PostalAddress",
    streetAddress: street,
    addressLocality: city,
    addressRegion: "Kerala",
    postalCode: pin,
    addressCountry: "IN",
  },
  geo: { "@type": "GeoCoordinates", latitude: lat, longitude: lng },
  openingHoursSpecification: daily(opens, closes),
  parentOrganization: { "@id": `${SITE}/#organization` },
  hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${city}`)}`,
}));

export const EVENT_VENUE_LD = {
  "@context": "https://schema.org",
  "@type": ["EventVenue", "CafeOrCoffeeShop"],
  name: "Jaji's Q Café & Event Hall",
  url: `${SITE}/event-hall`,
  telephone: "+91 70346 26625",
  maximumAttendeeCapacity: 400,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Near Children's Park, Asramam",
    addressLocality: "Kollam",
    addressRegion: "Kerala",
    postalCode: "691001",
    addressCountry: "IN",
  },
  parentOrganization: { "@id": `${SITE}/#organization` },
};

export const FOOD_COURT_LD = {
  "@context": "https://schema.org",
  "@type": "FoodEstablishment",
  name: "Jaji's Food Court",
  url: `${SITE}/food-court`,
  telephone: "+91 70346 26627",
  servesCuisine: ["South Indian", "Chinese", "Juices", "Tea"],
  address: {
    "@type": "PostalAddress",
    streetAddress: "Ashramam Maidanam",
    addressLocality: "Kollam",
    addressRegion: "Kerala",
    postalCode: "691001",
    addressCountry: "IN",
  },
  parentOrganization: { "@id": `${SITE}/#organization` },
};

export const STUDIO_LD = {
  "@context": "https://schema.org",
  "@type": "ClothingStore",
  name: "Jaji's Designing & Stitching Studio",
  url: `${SITE}/designing-stitching`,
  telephone: "+91 96452 96450",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Opposite KFC, Polayathodu",
    addressLocality: "Kollam",
    addressRegion: "Kerala",
    postalCode: "691021",
    addressCountry: "IN",
  },
  parentOrganization: { "@id": `${SITE}/#organization` },
};

export const ACADEMY_LD = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: "Jaji's Beauty Academy",
  url: `${SITE}/academy`,
  telephone: "+91 97440 12345",
  address: {
    "@type": "PostalAddress",
    streetAddress: "1st Floor, Narayaneeyam, Near KFC, Polayathodu",
    addressLocality: "Kollam",
    addressRegion: "Kerala",
    postalCode: "691021",
    addressCountry: "IN",
  },
  parentOrganization: { "@id": `${SITE}/#organization` },
};


// Questions people search for; shown on the Salons page and marked up for Google.
export const SALON_FAQ = [
  [
    "Where are Jaji's salons?",
    "Jaji's has salons at RP Mall (Kollam), Polayathodu (Kollam), Karunagappally, Sasthamcotta, Paravur and Vazhuthacaud (Thiruvananthapuram). Each salon's address, phone number and directions are listed on this page.",
  ],
  [
    "Do you do bridal makeup in Kollam?",
    "Yes. Our bridal makeup studios and bride/groom makeover studios in Kollam, Sasthamcotta, Paravur and Trivandrum offer bridal makeup, hair styling and pre-wedding packages for brides and grooms.",
  ],
  [
    "Are Jaji's salons unisex?",
    "Yes. Jaji's Innovation salons are unisex family salons offering hair, skin, spa and grooming services for women, men and children.",
  ],
  [
    "Are you open on Sundays?",
    "Yes, our salons are open every day. Most are open from 10 AM to 9 PM; Polayathodu opens at 9 AM and Sasthamcotta closes at 8 PM.",
  ],
  [
    "How do I book an appointment?",
    "Call or WhatsApp your nearest salon using the numbers on this page, or contact us through the Contact page.",
  ],
];

export const SALON_FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: SALON_FAQ.map(([q, a]) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

/** Which structured data goes on which page (Organization + WebSite go everywhere). */
// Jaji's Signature Skin & Hair Clinic (its own site: jajissignatureclinic.com). Details as on that site, Nov 2026.
export const CLINIC = {
  name: "Jaji's Signature Skin & Hair Clinic",
  address: "4th Floor, RP Mall, Taluk Kachery, Kollam, Kerala 691001",
  phone: "+91 90615 61500",
  rating: "4.9",
  site: "https://jajissignatureclinic.com/",
  image: "https://jajissignatureclinic.com/media/hero-poster.webp",
  maps: "https://www.google.com/maps/search/?api=1&query=Jajis+Signature+Skin+%26+Hair+Clinic+RP+Mall+Kollam&query_place_id=ChIJSyNpBQr9BTsRORPkU1npRJ4",
};

export const CLINIC_FAQ = [
  [
    "Where is Jaji's Signature Skin & Hair Clinic?",
    "On the 4th floor of RP Mall, Taluk Kachery, Kollam, next to Jaji's salon. It is open every day from 10 AM to 8 PM. Call +91 90615 61500 to book a consultation.",
  ],
  [
    "Who treats patients at the clinic?",
    "Every treatment plan is made by our dermatologists and aesthetic doctors after a consultation, and treatments are carried out by the doctors and our clinical team.",
  ],
  [
    "Which hair fall treatments do you offer?",
    "Hair PRP therapy, GFC hair treatment and Exos GFC with exosomes, planned after a scalp examination. Hair PRP is also available as a 6-sitting package.",
  ],
  [
    "Do you offer laser hair reduction in Kollam?",
    "Yes — with an 808 nm diode laser with cooling, for the face, underarms, arms, legs and full body. Usually 6–8 sessions are recommended.",
  ],
  [
    "Is the clinic the same as the salon?",
    "No. The salon does hair, beauty and bridal services; the clinic is a medical skin and hair clinic run by doctors. Both are part of Jaji's Innovation and sit side by side at RP Mall.",
  ],
];

const CLINIC_LD = {
  "@context": "https://schema.org",
  "@type": ["MedicalClinic", "MedicalBusiness"],
  "@id": "https://jajissignatureclinic.com/#clinic",
  name: "Jaji's Signature Hair & Skin Clinic",
  alternateName: ["Jajis Signature Skin & Hair Clinic", "Jaji's Signature Clinic"],
  url: "https://jajissignatureclinic.com/",
  telephone: "+91-9061561500",
  medicalSpecialty: "Dermatology",
  priceRange: "₹₹",
  image: "https://jajissignatureclinic.com/media/hero-poster.webp",
  address: { "@type": "PostalAddress", streetAddress: "4th Floor, RP Mall, Taluk Kachery", addressLocality: "Kollam", addressRegion: "Kerala", postalCode: "691001", addressCountry: "IN" },
  geo: { "@type": "GeoCoordinates", latitude: 8.8897821, longitude: 76.5858082 },
  openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "10:00", closes: "20:00" }],
  parentOrganization: { "@id": `${SITE}/#organization` },
};

const CLINIC_FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: CLINIC_FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
};

export const KOLLAM_FAQ = [
  [
    "Which is the best salon in Kollam?",
    "Jaji's Innovation has been Kollam's family salon since 2002. Our RP Mall and Polayathodu salons are rated 4.6 on Google by more than 8,900 guests, and offer hair, skin, spa and bridal services under one roof.",
  ],
  [
    "Which is the best beauty parlour in Kollam?",
    "Jaji's Innovation at RP Mall and Polayathodu is a full beauty parlour and salon in one: facials and clean-ups, threading, waxing, manicure, pedicure, hair treatments and bridal makeup for ladies, gents and kids. Both are rated 4.6 on Google and open every day.",
  ],
  [
    "Where are Jaji's salons in Kollam?",
    "Jaji's Innovation is on the 4th floor of RP Mall, Taluk Kachery, Kollam, and Jaji's Express Family Salon is on the 1st floor of Narayaneeyam, near KFC, Polayathodu. We also have salons at Karunagappally, Sasthamcotta and Paravur.",
  ],
  [
    "Which is a good hair salon in Kollam for ladies and gents?",
    "Jaji's Innovation at RP Mall and Jaji's Express at Polayathodu are unisex hair salons with stylists for women, men and kids: haircuts and styling, global colour, highlights and balayage, keratin, smoothening, hair botox and hair spa. Both are rated 4.6 on Google and open every day.",
  ],
  [
    "Is Jaji's a unisex salon?",
    "Yes. Jaji's salons in Kollam are unisex family salons for women, men and children, with bride and groom makeover studios.",
  ],
  [
    "Can I book a salon appointment online in Kollam?",
    "Yes. Choose RP Mall or Polayathodu at jajisinnovation.com/book, pick your service and a free time, and pay at the salon. You can also call or walk in.",
  ],
  [
    "Do you do bridal makeup in Kollam?",
    "Yes. Our bride and groom studios at RP Mall and Polayathodu offer bridal makeup, hairstyling, saree draping and pre-wedding skin and hair care. Call the salon to plan your look and trial.",
  ],
  [
    "What are the opening hours of Jaji's salons in Kollam?",
    "Both Kollam salons are open every day. RP Mall is open 10 AM to 9 PM and Polayathodu 9 AM to 9 PM.",
  ],
];

export const KOLLAM_FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: KOLLAM_FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
};

const KOLLAM_BREADCRUMB_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Salons", item: `${SITE}/salons` },
    { "@type": "ListItem", position: 3, name: "Salons in Kollam", item: `${SITE}/kollam` },
  ],
};

export const TRIVANDRUM_FAQ = [
  [
    "Which is a good salon and beauty parlour in Trivandrum?",
    "Jaji's Innovation at Vazhuthacaud, opposite Trivandrum Club, is a unisex salon, beauty parlour and bridal makeup studio rated 4.7 on Google by more than 2,900 guests. Jaji's has been Kerala's family salon since 2002.",
  ],
  [
    "What are the reviews like for Jaji's Vazhuthacaud?",
    "Jaji's Vazhuthacaud is rated 4.7 out of 5 on Google from 2,900+ reviews (December 2026). To read what guests say, use the \"Read Google reviews\" link on this page — it opens the salon's own Google Maps listing.",
  ],
  [
    "Where is Jaji's Vazhuthacaud salon in Trivandrum?",
    "Ground Floor, KEK Tower, opposite Trivandrum Club, Nandavanam, Vazhuthacaud, Thiruvananthapuram 695014. Call +91 92072 09207.",
  ],
  [
    "Is Jaji's Vazhuthacaud a unisex salon?",
    "Yes. It is a unisex family salon for women, men and children, with a bride and groom makeover studio.",
  ],
  [
    "Do you do bridal makeup in Trivandrum?",
    "Yes. Our Vazhuthacaud studio offers bridal, engagement and reception makeup, hairstyling, saree draping and pre-wedding skin and hair care. Call the salon to plan your look and trial.",
  ],
  [
    "Where can I get hair colour done in Trivandrum?",
    "At Jaji's Vazhuthacaud, opposite Trivandrum Club. Our stylists do global hair colour, root touch-ups and grey coverage, highlights and balayage, and hair and beard colour for men. The price depends on your hair length and the colour you choose — call +91 92072 09207 for a quote, or see starting prices on our price list.",
  ],
  [
    "Is Jaji's Vazhuthacaud a good hair salon in Trivandrum?",
    "It is a full hair salon as well as a beauty parlour: haircuts for women, men and kids, styling, hair colour, keratin, smoothening, botox, nanoplastia and hair spa. It is rated 4.7 on Google by more than 2,900 guests.",
  ],
  [
    "What are the salon's opening hours?",
    "Jaji's Vazhuthacaud is open every day from 10 AM to 9 PM.",
  ],
  [
    "Can I book online?",
    "Yes. Choose Vazhuthacaud at jajisinnovation.com/book, pick your service and a free time, and pay at the salon. You can also call or walk in.",
  ],
];

const TRIVANDRUM_FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: TRIVANDRUM_FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
};

const crumbs = (name, path) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Salons", item: `${SITE}/salons` },
    { "@type": "ListItem", position: 3, name, item: `${SITE}${path}` },
  ],
});

export const PAGE_LD = {
  "/": SALON_LD,
  "/salons": [...SALON_LD, SALON_FAQ_LD],
  "/skin-hair-clinic": [CLINIC_LD, CLINIC_FAQ_LD],
  "/kollam": [...SALON_LD.slice(0, 2), KOLLAM_FAQ_LD, KOLLAM_BREADCRUMB_LD],
  "/trivandrum": [SALON_LD.find((x) => x["@id"].endsWith("vazhuthacaud-trivandrum")), TRIVANDRUM_FAQ_LD, crumbs("Salon in Trivandrum", "/trivandrum")],
  "/price-list": [PRICE_FAQ_LD, crumbs("Price list", "/price-list")],
  "/spa-kollam": [...SALON_LD.slice(0, 2), SPA_FAQ_LD, crumbs("Spa in Kollam", "/spa-kollam")],
  ...Object.fromEntries(
    Object.entries(BRANCHES).map(([path, b]) => {
      const ld = SALON_LD.find((x) => x.url === `${SITE}${path}`);
      return [path, [
        ld,
        { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: branchFaq(b).map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
        crumbs(`Salon in ${b.place.replace(", Kollam", "")}`, path),
      ]];
    }),
  ),
  "/contact": [...SALON_LD, EVENT_VENUE_LD, FOOD_COURT_LD, STUDIO_LD, ACADEMY_LD],
  "/event-hall": [EVENT_VENUE_LD],
  "/food-court": [FOOD_COURT_LD],
  "/designing-stitching": [STUDIO_LD],
  "/academy": [ACADEMY_LD],
};
