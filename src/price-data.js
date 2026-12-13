// Starting prices for the public price list (/price-list) and the spa page (/spa-kollam).
// Taken from the RP Mall, Kollam service menu in Zenoti. Regular prices are used, not limited-time offers.
// When prices change in Zenoti, update this file (and PRICE_LIST_DATE) so the pages stay right.
const SITE = "https://www.jajisinnovation.com";

export const PRICE_LIST_DATE = "13 December 2026";

const r = (n) => `₹${Number(n).toLocaleString("en-IN")}`;
const from = (n) => `from ${r(n)}`;

// [service, price text, optional note]
export const PRICE_LIST = [
  {
    category: "Haircuts & styling",
    items: [
      ["Gents haircut", from(200)],
      ["Ladies cut & finish", r(600), "Long hair ₹800"],
      ["Kids haircut", from(150)],
      ["Beard trim", r(100)],
      ["Beard styling", r(200)],
      ["Blow-dry setting", r(500)],
      ["Ironing", r(1350)],
      ["Tongs hairdo", r(1350)],
    ],
  },
  {
    category: "Hair colour",
    items: [
      ["Gents hair colour", r(750)],
      ["Beard colour", r(350)],
      ["Front root touch-up (ear to ear)", r(999)],
      ["Full root touch-up", from(1999)],
      ["Global colour", from(2999)],
      ["Global highlights", from(3999)],
      ["Balayage", r(3500)],
      ["Highlights (per streak)", r(299)],
    ],
  },
  {
    category: "Hair treatments",
    items: [
      ["Smoothening (ladies)", from(3500)],
      ["Keratin (ladies)", from(4500)],
      ["Straightening (ladies)", from(4500)],
      ["Keratin / botox (gents)", from(3500)],
      ["Botox QOD Brazilian treatment", from(7000)],
      ["Nanoplastia", r(8999)],
      ["Olaplex", from(1000), "Gents ₹1,000 · Ladies ₹2,000"],
      ["Dandruff treatment", from(500), "Gents ₹500 · Ladies ₹1,500"],
    ],
  },
  {
    category: "Hair spa",
    items: [
      ["Nourishing hair spa (gents)", r(500)],
      ["Nourishing hair spa (ladies)", r(1000)],
      ["Repair spa (ladies)", from(1350), "By hair length"],
      ["HydraSoft moisture spa", r(1499)],
      ["Luxury hair spa rituals", from(800), "Gents ₹800–₹2,500 · Ladies ₹1,200–₹3,000"],
    ],
  },
  {
    category: "Facials & clean-ups",
    items: [
      ["Moisturising clean-up", r(600)],
      ["Premium clean-up", r(1000)],
      ["Face de-tan", r(300)],
      ["Japanese cherry blossom de-pigmentation facial", r(999)],
      ["Charcoal acne-control facial", r(1200)],
      ["Instant glow facial", r(1500)],
      ["Acne-prone skin facial", r(2000)],
      ["Korean glass skin facial", r(2999)],
      ["Moroccan argan hydration facial", r(3000)],
      ["Jaji's Signature Tanclear facial", r(5000)],
      ["Bridal VC glow facial", r(5000)],
    ],
  },
  {
    category: "Threading & waxing",
    items: [
      ["Eyebrow threading", r(50)],
      ["Upper lip", r(40)],
      ["Full face threading", r(200)],
      ["Underarms", r(300)],
      ["Half arms / full arms", `${r(350)} / ${r(650)}`],
      ["Half legs / full legs", `${r(500)} / ${r(1000)}`],
      ["Full body wax", r(4500)],
    ],
  },
  {
    category: "Manicure, pedicure & nails",
    items: [
      ["Classic manicure", r(450)],
      ["Classic pedicure", r(800)],
      ["De-tan manicure / pedicure", `${r(800)} / ${r(1000)}`],
      ["Spa manicure / pedicure", `${r(1000)} / ${r(1300)}`],
      ["Jaji's Signature manicure / pedicure", `${r(1600)} / ${r(1900)}`],
      ["Gel polish", r(1200)],
      ["Gel extensions with gel polish (per hand)", r(1500)],
    ],
  },
  {
    category: "Massage & body",
    items: [
      ["Head massage", from(400), "Gents ₹400 · Ladies ₹600"],
      ["Foot massage", r(600)],
      ["Back massage", r(1100)],
      ["Reflexology", r(2500)],
      ["Hand polishing", r(1000)],
      ["Full back polishing", r(3000)],
      ["Body de-tan & scrub", r(4500)],
      ["Body polishing", r(6000)],
    ],
  },
  {
    category: "Bridal & groom makeup",
    items: [
      ["Bridal makeup", from(17000), "Packages ₹17,000–₹35,000"],
      ["Engagement makeup", from(12000)],
      ["Reception / post-wedding makeup", from(10000)],
      ["Groom makeup", from(3500)],
      ["Saree box pleating", r(500)],
    ],
  },
];

export const PRICE_FAQ = [
  [
    "How much is a haircut at Jaji's in Kollam?",
    "A gents haircut starts at ₹200 and a ladies cut & finish is ₹600 (₹800 for long hair) at RP Mall, Kollam. Kids' haircuts start at ₹150.",
  ],
  [
    "How much does keratin or smoothening cost at Jaji's?",
    "Smoothening for ladies starts at ₹3,500 and keratin at ₹4,500. Gents keratin or botox starts at ₹3,500. The final price depends on hair length and thickness.",
  ],
  [
    "What is the price of bridal makeup at Jaji's Kollam?",
    "Bridal makeup packages start at ₹17,000 and go up to ₹35,000, depending on the look and what is included. Engagement makeup starts at ₹12,000 and groom makeup at ₹3,500. Call the salon to plan your look.",
  ],
  [
    "How much is a facial at Jaji's?",
    "Clean-ups start at ₹600 and facials at ₹999. Popular facials include the Korean glass skin facial (₹2,999) and the Jaji's Signature Tanclear facial (₹5,000).",
  ],
  [
    "Are the prices the same at every Jaji's salon?",
    "Prices at our salons in Kollam, Karunagappally, Sasthamcotta, Paravur and Thiruvananthapuram are similar. For the exact price at your salon, pick it on the booking page or call the salon.",
  ],
];

export const PRICE_FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: PRICE_FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
};

export const breadcrumb = (name, path) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name, item: `${SITE}${path}` },
  ],
});

// ---- spa page (/spa-kollam): only spa services Jaji's actually offers.
export const SPA_SERVICES = [
  {
    title: "Hair spa",
    text: "Nourishing, repair, moisture and anti-dandruff hair spas, plus our HydraRevive and UltimateRevitalize spa rituals for women and men.",
    price: "Gents from ₹500 · Ladies from ₹1,000",
  },
  {
    title: "Head, back & foot massage",
    text: "Relaxing head massage, back massage and foot massage between appointments or after a long week.",
    price: "Head massage from ₹400 · Foot ₹600 · Back ₹1,100",
  },
  {
    title: "Reflexology",
    text: "Pressure-point foot reflexology to ease tired feet and help you unwind.",
    price: "₹2,500",
  },
  {
    title: "Spa manicure & pedicure",
    text: "Spa indulgence, de-tan, cream-bath and Jaji's Signature manicures and pedicures with massage, for women and men.",
    price: "Spa pedicure ₹1,300 · Signature pedicure ₹1,900",
  },
  {
    title: "Body polishing & scrub",
    text: "Body polishing, body de-tan and scrub, back polishing and hand polishing for smooth, even skin — popular before weddings.",
    price: "Hand ₹1,000 · Back ₹3,000 · Full body ₹6,000",
  },
  {
    title: "Facials",
    text: "Clean-ups, glow and de-tan facials, Korean glass skin and our Signature Tanclear facial.",
    price: "Clean-up from ₹600 · Facials from ₹999",
  },
];

export const SPA_FAQ = [
  [
    "Is there a spa at Jaji's in Kollam?",
    "Yes. Jaji's Innovation at RP Mall and Polayathodu, Kollam offers hair spa, head, back and foot massage, reflexology, spa manicure and pedicure, body polishing and facials. We do not offer full-body massage.",
  ],
  [
    "How much is a hair spa at Jaji's?",
    "Hair spa starts at ₹500 for men and ₹1,000 for women at RP Mall, Kollam. Luxury hair spa rituals cost ₹800 to ₹3,000.",
  ],
  [
    "Do you have spa services for men?",
    "Yes. Men can book hair spa, head massage, foot massage, spa manicure and pedicure, body polishing and facials at all our salons.",
  ],
  [
    "Where else can I get a spa at Jaji's?",
    "Spa services are also available at our Karunagappally, Sasthamcotta, Paravur and Vazhuthacaud (Thiruvananthapuram) salons.",
  ],
  [
    "Can I book a spa online?",
    "Yes. Choose your salon at jajisinnovation.com/book, pick the spa service and a free time, and pay at the salon.",
  ],
];

export const SPA_FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: SPA_FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
};
