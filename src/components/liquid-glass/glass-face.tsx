import { type ButtonHTMLAttributes } from "react";
import { GlassLayer, type GlassOptics } from "./glass-layer";

/** Frosted action button: light on a light page, dark glass on a dark one. */
const BUTTON_OPTICS: GlassOptics = {
  bendMode: "radial",
  borderColor: "#ffffff",
  borderAlpha: 0.42,
  borderWidth: 0.9,
  outlineColor: "#000000",
  outlineAlpha: 0.1,
  outlineWidth: 0.1,
  frostMix: 1,
  frostEdge: 1,
  saturation: 1.45,
  refraction: 1,
  bendDepth: 0.65,
  bendCurve: 10,
  dispersion: 0.08,
  magnify: 0,
  light: 0.4,
  cursorLight: true,
  shadow: 0.12,
  dark: {
    tintColor: "#1c2433",
    tint: 0.5,
    borderColor: "#ffffff",
    borderAlpha: 0.38,
    outlineColor: "#000000",
    outlineAlpha: 0.16,
  },
};

/** First child of a `data-glass-host` button or link. */
export function GlassFace() {
  return <GlassLayer tint={0.62} blur={2.5} optics={BUTTON_OPTICS} />;
}

export function GlassButton({ className = "", children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button data-glass-host className={className} {...props}>
      <GlassFace />
      {children}
    </button>
  );
}
