import { Link } from "react-router-dom";
import { FaMapMarkerAlt, FaPhoneAlt, FaClock } from "react-icons/fa";
import { SPA_SERVICES, SPA_FAQ } from "../price-data";
import { btn, eyebrow, wrap } from "../components/ui";
import heroImg from "../assets/img/home-salon-interior.webp";

// Landing page for "spa Kollam" / "spa in Kollam" / "hair spa Kollam" searches.
// Lists only the spa services Jaji's really offers (no full-body massage).

const KOLLAM = [
  {
    name: "Jaji's Innovation – RP Mall",
    address: "4th Floor, RP Mall, Taluk Kachery, Kollam 691001",
    hours: "Open every day, 10 AM – 9 PM",
    phone: "+91 98479 48242",
    book: "/book?salon=rp%20mall",
  },
  {
    name: "Jaji's Express Family Salon – Polayathodu",
    address: "1st Floor, Narayaneeyam, Near KFC, Polayathodu, Kollam 691021",
    hours: "Open every day, 9 AM – 9 PM",
    phone: "+91 97440 12345",
    book: "/book?salon=polayathodu",
  },
];

export default function SpaKollam() {
  return (
    <div className="bg-white text-black pt-24">
      <section className="relative h-[60vh] min-h-[440px] max-h-[680px] bg-black">
        <img src={heroImg} alt="Jaji's salon and spa at RP Mall, Kollam" fetchpriority="high" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/55 flex flex-col items-center justify-end text-center text-white px-6 pb-14 md:pb-20 gap-5">
          <p className="text-[0.75rem] tracking-[0.2em] uppercase text-gray-200">Jaji's Innovation · Kollam</p>
          <h1 className="text-[2rem] sm:text-5xl lg:text-6xl max-w-4xl">Spa in Kollam: hair spa, massage &amp; body care</h1>
          <p className="text-base md:text-lg max-w-2xl">
            Hair spa, head, back and foot massage, reflexology, spa pedicure and body polishing for women and men at RP Mall and
            Polayathodu.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link to="/book" className={btn.light}>Book a spa</Link>
            <Link to="/price-list" className={btn.ghostLight}>See all prices</Link>
          </div>
        </div>
      </section>

      <section className={`${wrap} py-16 md:py-20`}>
        <p className={`${eyebrow} text-center`}>Spa services in Kollam</p>
        <h2 className="text-3xl md:text-4xl text-center mt-3">Relax, restore, glow</h2>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-gray-200 border border-gray-200">
          {SPA_SERVICES.map((s) => (
            <div key={s.title} className="bg-white p-6 flex flex-col gap-2">
              <h3 className="text-lg">{s.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{s.text}</p>
              <p className="mt-auto pt-2 text-sm font-medium">{s.price}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-gray-600">
          Starting prices at RP Mall, Kollam. The salon confirms the final price before your service.
        </p>
      </section>

      <section className="bg-gray-100 py-16 md:py-20">
        <div className={wrap}>
          <h2 className="text-3xl md:text-4xl text-center">Where to find us in Kollam</h2>
          <div className="mt-10 grid md:grid-cols-2 gap-6">
            {KOLLAM.map((s) => (
              <article key={s.name} className="bg-white p-6 md:p-8 flex flex-col gap-4">
                <h3 className="text-xl md:text-2xl">{s.name}</h3>
                <p className="flex gap-2 text-sm"><FaMapMarkerAlt className="mt-1 shrink-0" aria-hidden="true" />{s.address}</p>
                <p className="flex items-center gap-2 text-sm"><FaClock aria-hidden="true" />{s.hours}</p>
                <p className="flex items-center gap-2 text-sm"><FaPhoneAlt aria-hidden="true" /><a href={`tel:${s.phone.replace(/\s/g, "")}`} className="underline">{s.phone}</a></p>
                <div className="mt-2"><Link to={s.book} className={btn.solid}>Book here</Link></div>
              </article>
            ))}
          </div>
          <p className="mt-8 text-center text-gray-700">
            Also at our <Link to="/salons" className="underline">Karunagappally, Sasthamcotta, Paravur</Link> and{" "}
            <Link to="/trivandrum" className="underline">Thiruvananthapuram</Link> salons.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-3xl md:text-4xl text-center">Spa questions</h2>
          <div className="mt-10 divide-y divide-gray-300 border-y border-gray-300">
            {SPA_FAQ.map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="cursor-pointer list-none flex justify-between gap-4 text-lg">
                  {q}<span className="text-gray-500 group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-3 text-gray-700 leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
          <p className="mt-10 text-center"><Link to="/book" className={btn.solid}>Book your spa</Link></p>
        </div>
      </section>
    </div>
  );
}
