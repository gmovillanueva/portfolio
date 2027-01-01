// Decorative diagrams. The card text describes the actual repository.
export function ProjectArt({ name }: { name: string }) {
  return (
    <svg
      className="project-art"
      aria-hidden="true"
      viewBox="0 0 360 108"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      {name === "Sharp Boids" ? (
        Array.from({ length: 25 }, (_, i) => {
          const x = 28 + i * 12,
            y = 51 + Math.sin(i * 0.27) * 20 + ((i * 17) % 41) - 20;
          return (
            <path
              key={i}
              transform={`translate(${x} ${y}) rotate(${Math.cos(i * 0.27) * 23})`}
              d="M-6 -5L8 0L-6 5L-3 0Z"
              fill={i % 6 === 0 ? "var(--gold)" : "currentColor"}
              stroke="none"
            />
          );
        })
      ) : name === "2D FEM Solver" ? (
        Array.from({ length: 36 }, (_, i) => {
          const x = 42 + (i % 12) * 22,
            y = 12 + Math.floor(i / 12) * 26;
          return (
            <path
              key={i}
              transform={`translate(${x} ${y})`}
              d={i % 2 ? "M0 0H22V26H0ZM0 0L22 26" : "M0 0H22V26H0ZM0 26L22 0"}
              fill={i % 7 === 0 ? "var(--pink)" : "none"}
              strokeWidth={0.9}
            />
          );
        })
      ) : name === "Capyba-UI" ? (
        <g>
          <rect x="62" y="14" width="108" height="80" rx="6" />
          <circle cx="82" cy="36" r="9" fill="var(--pink)" stroke="none" />
          <path d="M102 32H150M102 40H136M76 60H155M76 70H138M76 80H124" />
          <rect
            x="189"
            y="14"
            width="106"
            height="33"
            rx="6"
            fill="var(--gold)"
            stroke="none"
          />
          <path d="M205 30H278M271 24L278 30L271 36" stroke="var(--bg)" />
          <rect x="189" y="61" width="106" height="33" rx="16" />
          <circle cx="277" cy="77" r="10" fill="currentColor" />
        </g>
      ) : (
        [0, 1, 2].map((i) => (
          <g key={i} transform={`translate(72 ${12 + 31 * i})`}>
            <rect width="216" height="24" rx="5" />
            <rect x="8" y="6" width="12" height="12" rx="2" />
            {i !== 1 && (
              <path
                d="M10 11L14 15L22 5"
                stroke="var(--gold)"
                strokeWidth="3"
              />
            )}
            <path d={`M34 12H${175 - i * 34}`} />
            <circle cx="202" cy="12" r="3" fill="var(--pink)" stroke="none" />
          </g>
        ))
      )}
    </svg>
  );
}
