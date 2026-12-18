import "react";

/** React 19 style hoisting attributes used by the liquid-glass stylesheet. */
declare module "react" {
  interface StyleHTMLAttributes<T> {
    href?: string;
    precedence?: "default" | "low" | "high" | string;
  }
}
