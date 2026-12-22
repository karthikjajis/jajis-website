import { Link } from "react-router-dom";
import { PRICE_LIST, PRICE_LIST_DATE, PRICE_FAQ } from "../price-data";
import { btn, eyebrow, wrap } from "../components/ui";

// "jajis kollam price list" — starting prices from the RP Mall salon menu (see price-data.js).

export default function PriceList() {
  return (
    <div className="bg-white text-black pt-24">
      <section className="bg-black text-white">
        <div className={`${wrap} py-16 md:py-24 text-center flex flex-col items-center gap-5`}>
          <p className="text-[0.75rem] tracking-[0.2em] uppercase text-gray-300">Jaji's Innovation · Kollam</p>
          <h1 className="text-[2rem] sm:text-5xl max-w-3xl">Jaji's salon price list, Kollam</h1>
          <p className="text-gray-300 max-w-2xl">
            Starting prices for haircuts, colour, keratin, hair spa, facials, waxing, manicure, pedicure and bridal makeup at
            Jaji's Innovation, RP Mall, Kollam. Prices at our other salons are similar.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link to="/book" className={btn.light}>Book &amp; see live prices</Link>
            <a href="tel:+919847948242" className={btn.ghostLight}>Call RP Mall</a>
          </div>
        </div>
      </section>

      <section className={`${wrap} py-16 md:py-20`}>
        <div className="grid md:grid-cols-2 gap-x-16 gap-y-14">
          {PRICE_LIST.map(({ category, items }) => (
            <div key={category}>
              <h2 className="text-2xl md:text-3xl">{category}</h2>
              <table className="mt-5 w-full text-sm">
                <tbody>
                  {items.map(([name, price, note]) => (
                    <tr key={name} className="border-b border-gray-200">
                      <th scope="row" className="py-3 pr-4 text-left font-normal">
                        {name}
                        {note && <span className="block text-xs text-gray-500">{note}</span>}
                      </th>
                      <td className="py-3 text-right whitespace-nowrap">{price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>

        <div className="mt-14 bg-gray-100 p-6 md:p-8 text-sm text-gray-700 leading-relaxed">
          <p>
            <b>About these prices.</b> These are starting prices from our RP Mall, Kollam menu, checked on {PRICE_LIST_DATE}. The final
            price depends on hair length and type, the stylist and the products used, and offers change from time to time. The salon
            confirms the price with you before your service. For today's prices at your salon, choose it on the{" "}
            <Link to="/book" className="underline">booking page</Link>.
          </p>
        </div>
      </section>

      <section className="bg-gray-100 py-16 md:py-20">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-3xl md:text-4xl text-center">Price questions</h2>
          <div className="mt-10 divide-y divide-gray-300 border-y border-gray-300">
            {PRICE_FAQ.map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="cursor-pointer list-none flex justify-between gap-4 text-lg">
                  {q}<span className="text-gray-500 group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-3 text-gray-700 leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
          <p className="mt-10 text-center flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/book" className={btn.solid}>Book an appointment</Link>
            <Link to="/kollam" className={btn.outline}>Our Kollam salons</Link>
            <Link to="/spa-kollam" className={btn.outline}>Spa in Kollam</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
