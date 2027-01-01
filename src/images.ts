export const portraitSources = [320, 400, 640, 800, 1200]
  .map((w) => `/images/portrait/will-${w}.webp ${w}w`)
  .join(", ");
