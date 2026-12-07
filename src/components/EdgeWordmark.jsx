import React, { useEffect, useState } from "react";

const FONT_FAMILY = '"Space Grotesk", Inter, system-ui, sans-serif';
const FONT_WEIGHT = 700;
const SIZE = 100; // measurement size; the SVG scales to any width
const TRACKING = -0.04; // em, matches the tight display look

/** Tight ink box of `text` at SIZE px, measured with canvas. */
function measureInk(text) {
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return null;
  ctx.font = `${FONT_WEIGHT} ${SIZE}px ${FONT_FAMILY}`;
  if ("letterSpacing" in ctx) ctx.letterSpacing = `${TRACKING * SIZE}px`;
  const m = ctx.measureText(text);
  const left = -m.actualBoundingBoxLeft;
  const width = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  const ascent = m.actualBoundingBoxAscent;
  if (!width || !ascent) return null;
  return { left, width, ascent };
}

/**
 * A word sized so its letters touch the left and right edges of its container
 * and sit flat on the bottom edge. Decorative: hidden from screen readers.
 */
export default function EdgeWordmark({ text, className = "" }) {
  const [box, setBox] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const update = () => {
      const ink = measureInk(text);
      if (!cancelled && ink) setBox(ink);
    };
    update();
    document.fonts?.load(`${FONT_WEIGHT} ${SIZE}px "Space Grotesk"`, text).then(update, () => {});
    return () => {
      cancelled = true;
    };
  }, [text]);

  if (!box) return <div className={`aspect-[5/1] w-full ${className}`} aria-hidden="true" />;

  return (
    <svg
      className={`block w-full ${className}`}
      viewBox={`${box.left} ${-box.ascent} ${box.width} ${box.ascent}`}
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
      focusable="false"
    >
      <text
        x="0"
        y="0"
        fill="currentColor"
        style={{
          fontFamily: FONT_FAMILY,
          fontWeight: FONT_WEIGHT,
          fontSize: `${SIZE}px`,
          letterSpacing: `${TRACKING * SIZE}px`,
        }}
      >
        {text}
      </text>
    </svg>
  );
}
