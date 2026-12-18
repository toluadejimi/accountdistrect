const base = import.meta.env.BASE_URL || "/";

type BrandLogoProps = {
  className?: string;
  alt?: string;
  /** White wordmark for panels that stay dark in both themes. */
  onDark?: boolean;
};

export function BrandLogo({ className = "", alt = "acctdistrict", onDark = false }: BrandLogoProps) {
  const light = `${base}brand/logo-light.png`;
  const dark = `${base}brand/logo-dark.png`;

  if (onDark) {
    return (
      <span className={`brand-logo brand-logo--on-dark ${className}`}>
        <img src={dark} alt={alt} />
      </span>
    );
  }

  return (
    <span className={`brand-logo ${className}`}>
      <img src={light} alt={alt} className="brand-logo__light" />
      <img src={dark} alt="" className="brand-logo__dark" />
    </span>
  );
}
