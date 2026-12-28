import { Link } from "react-router-dom";
import { FaMapMarkerAlt, FaPhoneAlt, FaStar, FaClock } from "react-icons/fa";
import { TRIVANDRUM_FAQ } from "../business-data";
import { btn, eyebrow, wrap } from "../components/ui";
import heroImg from "../assets/img/home-salon-interior.webp";
import bridalImg from "../assets/img/home-bridal.webp";

// Landing page for "beauty parlour Trivandrum" / "best salon in Trivandrum" / "hair salon Trivandrum" searches.
// Rating is the Google rating of the Vazhuthacaud listing (checked Dec 2026) — update it now and then.

const SALON = {
  name: "Jaji's Innovation – Vazhuthacaud",
  tag: "Unisex beauty salon · Bridal makeup studio",
  address: "Ground Floor, KEK Tower, Opposite Trivandrum Club, Nandavanam, Vazhuthacaud, Thiruvananthapuram 695014",
  hours: "Open every day, 10 AM – 9 PM",
  phone: "+91 92072 09207",
  rating: 4.7,
  reviews: "2,900+",
  maps: "https://www.google.com/maps/search/?api=1&query=Jaji's%20Innovation%20Vazhuthacaud%20Thiruvananthapuram&query_place_id=ChIJQf-URDK7BTsR9Zwy0_MlSmY",
  book: "/book?salon=vazhuthacaud",
};

const SERVICES = [
  ["Haircuts & hair styling", "A full hair salon in Trivandrum: precision cuts for women, men and kids, blow-dries, ironing, party styling and updos."],
  ["Hair colour in Trivandrum", "Global colour, root touch-ups and grey coverage, highlights and balayage for women, plus hair and beard colour for men — done with professional salon colour."],
  ["Keratin, smoothening & hair spa", "Keratin, smoothening, straightening, botox, nanoplastia, Olaplex and hair spa rituals."],
  ["Facials & skin", "Clean-ups, de-tan, glow, Korean glass skin and Jaji's Signature Tanclear facials."],
  ["Bridal & groom makeover", "Bridal, engagement and reception makeup, saree draping and hairstyling for brides and grooms."],
  ["Hands, feet & waxing", "Manicure, pedicure, gel nails, threading and waxing."],
];

const AREAS = [
  "Vazhuthacaud", "Thycaud", "Sasthamangalam", "Vellayambalam", "Kowdiar", "Palayam", "Statue", "Thampanoor",
  "Jagathy", "Poojappura", "Pattom", "Kesavadasapuram",
];

export default function TrivandrumSalon() {
  return (
    <div className="bg-white text-black pt-24">
      <section className="relative h-[70vh] min-h-[480px] max-h-[760px] bg-black">
        <img src={heroImg} alt="A Jaji's Innovation salon" fetchpriority="high" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-end text-center text-white px-6 pb-14 md:pb-20 gap-5">
          <p className="text-[0.75rem] tracking-[0.2em] uppercase text-gray-200">Jaji's Innovation · Vazhuthacaud</p>
          <h1 className="text-[2rem] sm:text-5xl lg:text-6xl max-w-4xl">Jaji's Vazhuthacaud — salon &amp; beauty parlour in Trivandrum</h1>
          <p className="text-base md:text-lg max-w-2xl">
            <FaStar className="inline -mt-1 mr-1" aria-hidden="true" />{SALON.rating} on Google from {SALON.reviews} reviews — opposite
            Trivandrum Club, Vazhuthacaud.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link to={SALON.book} className={btn.light}>Book an appointment</Link>
            <a href="#visit" className={btn.ghostLight}>Find us</a>
          </div>
        </div>
      </section>

      <section className={`${wrap} py-16 md:py-20 grid md:grid-cols-2 gap-10 items-center`}>
        <div>
          <p className={eyebrow}>Jaji's in Thiruvananthapuram</p>
          <h2 className="text-3xl md:text-4xl mt-3">A unisex salon, beauty parlour and bridal studio in the heart of the city</h2>
          <div className="mt-6 space-y-4 text-gray-700 leading-relaxed">
            <p>
              Jaji's Innovation has been Kerala's family salon since 2002, and our Vazhuthacaud salon brings the same team training,
              products and care to Thiruvananthapuram. It is a full salon and beauty parlour in one: haircuts, colour, keratin and
              smoothening, hair spa, facials, threading, waxing, manicure and pedicure, and complete bride and groom makeovers.
            </p>
            <p>
              Book online in a minute, call us, or walk in — we're open every day from 10 AM to 9 PM.
            </p>
          </div>
          <ul className="mt-8 grid grid-cols-3 gap-4 text-center">
            <li className="border border-gray-200 py-5"><b className="block text-2xl">{SALON.rating}★</b><span className="text-xs text-gray-600">Google rating</span></li>
            <li className="border border-gray-200 py-5"><b className="block text-2xl">{SALON.reviews}</b><span className="text-xs text-gray-600">Google reviews</span></li>
            <li className="border border-gray-200 py-5"><b className="block text-2xl">2002</b><span className="text-xs text-gray-600">Jaji's since</span></li>
          </ul>
          <p className="mt-4 text-sm">
            <a href={SALON.maps} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Read Google reviews of Jaji's Vazhuthacaud</a>
          </p>
        </div>
        <article id="visit" className="bg-gray-100 p-6 md:p-8 flex flex-col gap-4 scroll-mt-24">
          <div>
            <h2 className="text-xl md:text-2xl">{SALON.name}</h2>
            <p className="text-sm text-gray-600 mt-1">{SALON.tag}</p>
          </div>
          <p className="flex gap-2 text-sm"><FaMapMarkerAlt className="mt-1 shrink-0" aria-hidden="true" />{SALON.address}</p>
          <p className="flex items-center gap-2 text-sm"><FaClock aria-hidden="true" />{SALON.hours}</p>
          <p className="flex items-center gap-2 text-sm"><FaPhoneAlt aria-hidden="true" /><a href={`tel:${SALON.phone.replace(/\s/g, "")}`} className="underline">{SALON.phone}</a></p>
          <div className="mt-2 flex flex-col sm:flex-row gap-3">
            <Link to={SALON.book} className={btn.solid}>Book here</Link>
            <a href={SALON.maps} target="_blank" rel="noopener noreferrer" className={btn.outline}>Directions</a>
          </div>
        </article>
      </section>

      <section className="bg-gray-100 py-16 md:py-20">
        <div className={wrap}>
          <p className={`${eyebrow} text-center`}>Salon &amp; beauty parlour services in Trivandrum</p>
          <h2 className="text-3xl md:text-4xl text-center mt-3">Everything for hair, skin and your big day</h2>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-gray-200 border border-gray-200">
            {SERVICES.map(([t, d]) => (
              <div key={t} className="bg-white p-6">
                <h3 className="text-lg">{t}</h3>
                <p className="mt-2 text-sm text-gray-600 leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-center flex flex-col sm:flex-row gap-3 justify-center">
            <Link to={SALON.book} className={btn.solid}>Book online</Link>
            <Link to="/price-list" className={btn.outline}>See prices</Link>
          </p>
        </div>
      </section>

      <section className="grid md:grid-cols-2 bg-black text-white">
        <img src={bridalImg} alt="Bridal makeover by Jaji's" loading="lazy" className="w-full h-full min-h-[320px] object-cover" />
        <div className="px-6 py-16 md:px-16 flex flex-col justify-center gap-5">
          <p className="text-[0.75rem] tracking-[0.2em] uppercase text-gray-400">Bridal makeup in Trivandrum</p>
          <h2 className="text-3xl md:text-4xl font-light">Bride &amp; groom makeovers</h2>
          <p className="text-gray-300 max-w-md">
            Bridal, engagement and reception makeup, hairstyling, saree draping and pre-wedding skin and hair care — planned with you at
            our Vazhuthacaud studio.
          </p>
          <div><a href="tel:+919207209207" className={btn.light}>Call to plan your bridal look</a></div>
        </div>
      </section>

      <section className={`${wrap} py-16 md:py-20 grid md:grid-cols-2 gap-10`}>
        <div>
          <h2 className="text-2xl md:text-3xl">Near you in Thiruvananthapuram</h2>
          <p className="mt-4 text-gray-700 leading-relaxed">
            Jaji's Vazhuthacaud is our salon in Thiruvananthapuram (Trivandrum, TVM). Guests come here from {AREAS.slice(0, -1).join(", ")} and {AREAS.at(-1)}. We're opposite Trivandrum
            Club on C.V. Raman Pillai Road.
          </p>
        </div>
        <div>
          <h2 className="text-2xl md:text-3xl">More Jaji's salons</h2>
          <ul className="mt-4 space-y-2 text-gray-700">
            <li><Link to="/rp-mall-kollam" className="underline underline-offset-4">RP Mall, Kollam</Link></li>
            <li><Link to="/polayathodu" className="underline underline-offset-4">Polayathodu, Kollam</Link></li>
            <li><Link to="/karunagappally" className="underline underline-offset-4">Karunagappally</Link></li>
            <li><Link to="/sasthamcotta" className="underline underline-offset-4">Sasthamcotta</Link></li>
            <li><Link to="/paravur" className="underline underline-offset-4">Paravur</Link></li>
            <li><Link to="/skin-hair-clinic" className="underline underline-offset-4">Signature Skin &amp; Hair Clinic, RP Mall, Kollam</Link></li>
          </ul>
          <p className="mt-4"><Link to="/salons" className="underline underline-offset-4">All salons, addresses and phone numbers</Link></p>
        </div>
      </section>

      <section className="bg-gray-100 py-16 md:py-20">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-3xl md:text-4xl text-center">Questions about Jaji's Vazhuthacaud</h2>
          <div className="mt-10 divide-y divide-gray-300 border-y border-gray-300">
            {TRIVANDRUM_FAQ.map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="cursor-pointer list-none flex justify-between gap-4 text-lg">
                  {q}<span className="text-gray-500 group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-3 text-gray-700 leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
          <p className="mt-10 text-center"><Link to={SALON.book} className={btn.solid}>Book your appointment</Link></p>
        </div>
      </section>
    </div>
  );
}
