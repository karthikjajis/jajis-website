import { Link, useLocation } from "react-router-dom";
import { FaMapMarkerAlt, FaPhoneAlt, FaStar, FaClock } from "react-icons/fa";
import { BRANCHES, branchFaq, mapsUrl } from "../branches";
import { btn, eyebrow, wrap } from "../components/ui";
import saloon3 from "../assets/img/saloon-3.webp";
import saloon4 from "../assets/img/saloon-4.webp";
import saloon7 from "../assets/img/saloon-7.webp";
import saloon8 from "../assets/img/saloon-8.webp";
import salonFront from "../assets/img/home-salon-front.webp";
import bridalImg from "../assets/img/home-bridal.webp";

// One template for every branch landing page; the content comes from src/branches.js.
const IMAGES = { "saloon-3": saloon3, "saloon-4": saloon4, "saloon-7": saloon7, "saloon-8": saloon8, "home-salon-front": salonFront };

const SERVICES = [
  ["Haircuts & styling", "Precision cuts for women, men and kids, blow-dries, ironing, party styling and updos."],
  ["Hair colour", "Global colour, highlights, balayage and grey coverage with professional brands."],
  ["Keratin, smoothening & hair spa", "Keratin, smoothening, straightening, botox, nanoplastia, Olaplex and hair spa rituals."],
  ["Facials & skin", "Clean-ups, de-tan, glow, Korean glass skin and Jaji's Signature Tanclear facials."],
  ["Bridal & groom makeover", "Bridal, engagement and reception makeup, saree draping and hairstyling for brides and grooms."],
  ["Hands, feet, waxing & massage", "Manicure, pedicure, threading, waxing, head, back and foot massage."],
];

const OTHERS = [
  ["/rp-mall-kollam", "RP Mall, Kollam"],
  ["/polayathodu", "Polayathodu, Kollam"],
  ["/karunagappally", "Karunagappally"],
  ["/sasthamcotta", "Sasthamcotta"],
  ["/paravur", "Paravur"],
  ["/trivandrum", "Vazhuthacaud, Thiruvananthapuram"],
];

// The two Kollam city salons listed on the spa page.
const SPA_PATHS = ["/rp-mall-kollam", "/polayathodu"];

export default function BranchSalon() {
  const path = useLocation().pathname.replace(/\/+$/, "") || "/";
  const b = BRANCHES[path] || BRANCHES["/karunagappally"];
  const short = b.place.replace(", Kollam", "");
  const book = `/book?salon=${b.book}`;
  const tel = `tel:${b.phone.replace(/\s/g, "")}`;
  const faq = branchFaq(b);

  return (
    <div className="bg-white text-black pt-24">
      <section className="relative h-[70vh] min-h-[480px] max-h-[760px] bg-black">
        <img src={IMAGES[b.image]} alt="A Jaji's Innovation salon" fetchpriority="high" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-end text-center text-white px-6 pb-14 md:pb-20 gap-5">
          <p className="text-[0.75rem] tracking-[0.2em] uppercase text-gray-200">Jaji's Innovation · {b.place}</p>
          <h1 className="text-[2rem] sm:text-5xl lg:text-6xl max-w-4xl">{b.h1}</h1>
          <p className="text-base md:text-lg max-w-2xl">
            <FaStar className="inline -mt-1 mr-1" aria-hidden="true" />{b.rating} on Google from {b.reviews} reviews — {b.landmark}.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link to={book} className={btn.light}>Book an appointment</Link>
            <a href="#visit" className={btn.ghostLight}>Find us</a>
          </div>
        </div>
      </section>

      <section className={`${wrap} py-16 md:py-20 grid md:grid-cols-2 gap-10 items-center`}>
        <div>
          <p className={eyebrow}>Jaji's in {short}</p>
          <h2 className="text-3xl md:text-4xl mt-3">Unisex salon, beauty parlour and bridal studio in {short}</h2>
          <div className="mt-6 space-y-4 text-gray-700 leading-relaxed">
            <p>{b.intro}</p>
            <p>Jaji's Innovation has been Kerala's family salon since 2002. Book online in a minute, call us, or walk in — {b.hours.replace("Open ", "we're open ")}.</p>
          </div>
          <ul className="mt-8 grid grid-cols-3 gap-4 text-center">
            <li className="border border-gray-200 py-5"><b className="block text-2xl">{b.rating}★</b><span className="text-xs text-gray-600">Google rating</span></li>
            <li className="border border-gray-200 py-5"><b className="block text-2xl">{b.reviews}</b><span className="text-xs text-gray-600">Google reviews</span></li>
            <li className="border border-gray-200 py-5"><b className="block text-2xl">2002</b><span className="text-xs text-gray-600">Jaji's since</span></li>
          </ul>
          <p className="mt-4 text-sm">
            <a href={mapsUrl(b)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Read Google reviews of {b.aka || `Jaji's ${short}`}</a>
          </p>
        </div>
        <article id="visit" className="bg-gray-100 p-6 md:p-8 flex flex-col gap-4 scroll-mt-24">
          <div>
            <h2 className="text-xl md:text-2xl">{b.name}</h2>
            <p className="text-sm text-gray-600 mt-1">{b.tag}</p>
            {b.aka && <p className="text-sm text-gray-600 mt-1">On Google Maps: {b.aka}</p>}
          </div>
          <p className="flex gap-2 text-sm"><FaMapMarkerAlt className="mt-1 shrink-0" aria-hidden="true" />{b.address}</p>
          <p className="flex items-center gap-2 text-sm"><FaClock aria-hidden="true" />{b.hours}</p>
          <p className="flex items-center gap-2 text-sm"><FaPhoneAlt aria-hidden="true" /><a href={tel} className="underline">{b.phone}</a></p>
          <div className="mt-2 flex flex-col sm:flex-row gap-3">
            <Link to={book} className={btn.solid}>Book here</Link>
            <a href={mapsUrl(b)} target="_blank" rel="noopener noreferrer" className={btn.outline}>Directions</a>
          </div>
        </article>
      </section>

      <section className="bg-gray-100 py-16 md:py-20">
        <div className={wrap}>
          <p className={`${eyebrow} text-center`}>Salon &amp; beauty parlour services in {short}</p>
          <h2 className="text-3xl md:text-4xl text-center mt-3">Everything for hair, skin and your big day</h2>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-gray-200 border border-gray-200">
            {SERVICES.map(([t, d]) => (
              <div key={t} className="bg-white p-6">
                <h3 className="text-lg">{t}</h3>
                <p className="mt-2 text-sm text-gray-600 leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
          {b.spa && (
            <div className="mt-10 bg-white border border-gray-200 p-6 md:p-8 max-w-3xl mx-auto text-center">
              <h3 className="text-2xl">{b.spaTitle || `Spa in ${short}`}</h3>
              <p className="mt-3 text-gray-700 leading-relaxed">{b.spa}</p>
            </div>
          )}
          <p className="mt-8 text-center flex flex-col sm:flex-row gap-3 justify-center">
            <Link to={book} className={btn.solid}>Book online</Link>
            <Link to="/price-list" className={btn.outline}>Jaji’s price list</Link>
            {SPA_PATHS.includes(path) && <Link to="/spa-kollam" className={btn.outline}>Spa in Kollam</Link>}
          </p>
        </div>
      </section>

      <section className="grid md:grid-cols-2 bg-black text-white">
        <img src={bridalImg} alt="Bridal makeover by Jaji's" loading="lazy" className="w-full h-full min-h-[320px] object-cover" />
        <div className="px-6 py-16 md:px-16 flex flex-col justify-center gap-5">
          <p className="text-[0.75rem] tracking-[0.2em] uppercase text-gray-400">Bridal makeup in {short}</p>
          <h2 className="text-3xl md:text-4xl font-light">Bride &amp; groom makeovers</h2>
          <p className="text-gray-300 max-w-md">
            Bridal, engagement and reception makeup, hairstyling, saree draping and pre-wedding skin and hair care — planned with you at
            Jaji's {short}.
          </p>
          <div><a href={tel} className={btn.light}>Call to plan your bridal look</a></div>
        </div>
      </section>

      <section className={`${wrap} py-16 md:py-20 grid md:grid-cols-2 gap-10`}>
        <div>
          <h2 className="text-2xl md:text-3xl">Near you in and around {short}</h2>
          <p className="mt-4 text-gray-700 leading-relaxed">
            Guests come to Jaji's {short} from {b.areas.slice(0, -1).join(", ")} and {b.areas.at(-1)}. You'll find us {b.landmark}.
          </p>
        </div>
        <div>
          <h2 className="text-2xl md:text-3xl">More Jaji's salons</h2>
          <ul className="mt-4 space-y-2 text-gray-700">
            {OTHERS.filter(([p]) => p !== path).map(([p, label]) => (
              <li key={p}><Link to={p} className="underline underline-offset-4">{label}</Link></li>
            ))}
            <li><Link to="/skin-hair-clinic" className="underline underline-offset-4">Signature Skin &amp; Hair Clinic, RP Mall, Kollam</Link></li>
          </ul>
          <p className="mt-4"><Link to="/salons" className="underline underline-offset-4">All salons, addresses and phone numbers</Link></p>
        </div>
      </section>

      <section className="bg-gray-100 py-16 md:py-20">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-3xl md:text-4xl text-center">Questions about Jaji's {short}</h2>
          <div className="mt-10 divide-y divide-gray-300 border-y border-gray-300">
            {faq.map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="cursor-pointer list-none flex justify-between gap-4 text-lg">
                  {q}<span className="text-gray-500 group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-3 text-gray-700 leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
          <p className="mt-10 text-center"><Link to={book} className={btn.solid}>Book your appointment</Link></p>
        </div>
      </section>
    </div>
  );
}
