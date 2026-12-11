// Home hero: the Scrolltide MIRÉ stage (a model who follows the cursor, then
// rises and turns 360° as you scroll). The 3D stage only runs in the browser;
// the pre-rendered HTML gets a still version of the same layout, so search
// engines and slow phones still see the heading, the wordmark and the links.
import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { brand } from "./site";
import "./stage.css";

const Stage = lazy(() => import("./Stage"));

function Shell() {
  return (
    <section className="stage stage--shell" aria-label="Jaji's">
      <div className="stage__sticky">
        <div className="wm" aria-hidden>
          <span className="wm__l display">{brand.wordmarkLeft}</span>
          <span className="wm__r display">{brand.wordmarkRight}</span>
        </div>
        <h1 className="sr-only">Jaji's Innovation — best salon &amp; beauty parlour in Kollam since 2002</h1>
        <p className="stage__intro label label--ink">
          <b>{brand.drop} — Jaji's since 2002.</b>{" "}
          <Link to="/book" className="link">Book</Link> · <Link to="/products" className="link">Shop</Link>
        </p>
      </div>
    </section>
  );
}

export default function MireHero() {
  const [live, setLive] = useState(false);
  useEffect(() => {
    // WebGL-free canvas 2D, but it still needs a real browser.
    if (typeof window !== "undefined") setLive(true);
  }, []);
  if (!live) return <Shell />;
  return (
    <Suspense fallback={<Shell />}>
      <Stage />
    </Suspense>
  );
}
