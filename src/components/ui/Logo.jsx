/**
 * VAULTEX logo.
 * To use your own image: put it in the `public` folder and set its file name
 * below (for example '/logo.png' means public/logo.png).
 *
 * <Logo />               the logo image
 * <Logo size={56} />     bigger (size = height in px)
 * <Logo showText />      logo + VAULTEX name
 */
const LOGO_SRC = '../images/logo.png';

export default function Logo({ size = 44, showText = false, textSize = 20, style }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: Math.round(size * 0.28),
        lineHeight: 1,
        ...style,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={LOGO_SRC}
        alt="VAULTEX"
        style={{ height: size, width: 'auto', display: 'block', flexShrink: 0 }}
      />

      {showText && (
        <span
          style={{
            fontSize: textSize,
            fontWeight: 800,
            letterSpacing: '0.14em',
            color: 'var(--text-primary)',
          }}
        >
          VAULTEX
        </span>
      )}
    </span>
  );
}