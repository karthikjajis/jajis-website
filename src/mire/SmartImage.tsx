import { useMemo, useState } from "react";

type Props = {
  src: string;
  alt: string;
  className?: string;
  /** Shown on the placeholder if the image is missing. */
  label?: string;
  loading?: "lazy" | "eager";
};

/** `/a/b.webp` → [`/a/b.webp`, `/a/b.png`, `/a/b.jpg`] so unconverted PNG/JPG files also work. */
function candidates(src: string) {
  const m = src.match(/^(.*)\.(webp|png|jpe?g)$/i);
  if (!m) return [src];
  return [src, ...["webp", "png", "jpg"].filter((e) => e !== m[2].toLowerCase()).map((e) => `${m[1]}.${e}`)];
}

/**
 * <img> that tries .webp → .png → .jpg, then degrades to a labelled
 * placeholder, so the layout stays intact while an image is missing.
 */
export function SmartImage({ src, alt, className = "", label, loading = "lazy" }: Props) {
  const list = useMemo(() => candidates(src), [src]);
  const [attempt, setAttempt] = useState(0);

  if (attempt >= list.length) {
    return (
      <div className={`${className} smart-ph`} role="img" aria-label={alt || label}>
        <span className="label">{label ?? alt}</span>
        <span className="label smart-ph__path">{src}</span>
      </div>
    );
  }
  return (
    <img
      key={list[attempt]}
      src={list[attempt]}
      alt={alt}
      className={className}
      loading={loading}
      decoding="async"
      draggable={false}
      onError={() => setAttempt((a) => a + 1)}
    />
  );
}
