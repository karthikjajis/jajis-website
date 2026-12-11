/**
 * Jaji's 3D home hero (Scrolltide MIRÉ, adapted). Everything brand-specific
 * lives here: copy, the looks a visitor can tap, hotspot positions and film
 * settings.
 *
 * FILMS: put Jaji's frames in /public/frames/film01 (head turn) and
 * /public/frames/film02 (rise + 360° turn), each with its manifest.json.
 * Until then the hero draws a stand-in figure.
 */

export const brand = {
  name: "Jaji's",
  /** The hero wordmark is split around the model. */
  wordmarkLeft: "JA",
  wordmarkRight: "JI'S",
  drop: "The Bridal Edit",
  model: { name: "Jaji's model" },
  city: "Kollam",
  coords: "8.8932° N, 76.6141° E",
  studio: "Jaji's Studio, Kollam",
} as const;

export type Look = {
  id: string;
  kicker: string;
  name: string;
  /** Where the card's button goes. */
  to: string;
  cta: string;
  /** Cut-out that floats off during the turn (optional; skipped when null). */
  image: string | null;
  /**
   * Hotspot position in NORMALISED FILM COORDINATES (0–1 of the video frame,
   * not of the screen). To re-measure after swapping Film 02, open the site
   * with ?debug and click on the body to read coordinates.
   */
  hotspot: { x: number; y: number };
  side: "left" | "right";
  float: { x: number; y: number; r: number; size: number };
};

export const looks: Look[] = [
  {
    id: "hair",
    kicker: "Hair · Since 2002",
    name: "Bridal hairstyling",
    to: "/book",
    cta: "Book",
    image: null,
    hotspot: { x: 0.492, y: 0.12 },
    side: "left",
    float: { x: -21, y: -30, r: -14, size: 9 },
  },
  {
    id: "makeup",
    kicker: "Makeup · HD & airbrush",
    name: "Bridal makeup",
    to: "/book",
    cta: "Book",
    image: null,
    hotspot: { x: 0.515, y: 0.335 },
    side: "right",
    float: { x: 23, y: -18, r: 9, size: 15 },
  },
  {
    id: "hands",
    kicker: "Hands · Nails & mehendi",
    name: "Nail art & mehendi",
    to: "/book",
    cta: "Book",
    image: null,
    hotspot: { x: 0.442, y: 0.535 },
    side: "left",
    float: { x: -30, y: 2, r: -8, size: 15 },
  },
  {
    id: "outfit",
    kicker: "Outfit · Our own studio",
    name: "Designer bridal wear",
    to: "/designing-stitching",
    cta: "See",
    image: null,
    hotspot: { x: 0.53, y: 0.72 },
    side: "right",
    float: { x: 26, y: 18, r: 12, size: 17 },
  },
  {
    id: "care",
    kicker: "Aftercare · Jaji's Research",
    name: "Skin & hair care",
    to: "/products",
    cta: "Shop",
    image: null,
    hotspot: { x: 0.478, y: 0.962 },
    side: "left",
    float: { x: -19, y: 30, r: -18, size: 9 },
  },
];

export const films = {
  /** Cursor-scrubbed head turn. Frame 0 = she looks to the viewer's LEFT. */
  gaze: {
    dir: "/frames/film01",
    label: "Film 01 · Gaze",
    /** Set true if your frames turn the wrong way. */
    invert: false,
    /**
     * Continuity: where the head goes (0–1 along the film) as soon as the visitor
     * scrolls. This frame is the FIRST frame of the rise clip, so Film 01 hands
     * over to Film 02 on the identical pose.
     */
    handoff: 0.5297,
    /** Frames used by the placeholder if the folder has no manifest. */
    placeholderCount: 192,
  },
  /** Scroll-scrubbed: optional "rise" clip (crouch → standing) + full 360° "turn" clip. */
  turn: {
    dir: "/frames/film02",
    label: "Film 02 · The Turn",
    /** Share of the scroll the rise clip gets when the manifest has one (the rise is quick). */
    riseShare: 0.24,
    placeholderCount: 240,
  },
} as const;
