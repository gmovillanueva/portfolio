import { WindowPanel } from "./WindowPanel";
import { portraitSources } from "./images";
import { useEffect, useRef, useState } from "react";
import { heroASCII } from "./ascii";
import { usePreferences } from "./store";

function PortraitLayers() {
  return (
    <span className="picture">
      <img
        src="/images/portrait/will-400.webp"
        srcSet={portraitSources}
        sizes="(max-width: 490px) 81vw, (max-width: 760px) 395px, (max-width: 1220px) 33vw, 395px"
        alt="William Newton"
        width={3816}
        height={3816}
        fetchPriority="high"
      />
      <span className="characters" aria-hidden="true">
        {heroASCII.trimEnd().replace(/^\n/, "")}
      </span>
    </span>
  );
}

export function Portrait() {
  const { ascii, toggle } = usePreferences();
  const [preview, setPreview] = useState(false);
  const show = ascii || preview;
  return (
    <WindowPanel
      name="portrait"
      title={show ? "will.txt" : "will.webp"}
      className="portrait-window"
    >
      <button
        className="photo"
        aria-pressed={ascii}
        data-ascii={show}
        onPointerEnter={(e) => {
          if (
            e.pointerType === "mouse" &&
            matchMedia(
              "(hover:hover) and (prefers-reduced-motion:no-preference)",
            ).matches
          )
            setPreview(true);
        }}
        onPointerLeave={() => setPreview(false)}
        onClick={() => {
          setPreview(false);
          toggle(!ascii);
        }}
      >
        <PortraitLayers />
        <span className="sr-only">Toggle ASCII portrait</span>
        <span className="caption">
          <span>{ascii ? "[ IMG ]" : "[ ASCII ]"}</span>
          {preview && !ascii ? "Click to keep ASCII" : "Click to switch ↻"}
        </span>
      </button>
    </WindowPanel>
  );
}

// Keep navigation independent of the animation. A second switch replaces it immediately.
export function ModeScan({ cli }: { cli: boolean }) {
  const previous = useRef(cli);
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (previous.current === cli) return;
    previous.current = cli;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setActive(false);
      return;
    }
    setActive(true);
    const stop = () => setActive(false);
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") stop();
    };
    const timeout = setTimeout(stop, 890);
    window.addEventListener("keydown", escape);
    window.addEventListener("pointerdown", stop);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("keydown", escape);
      window.removeEventListener("pointerdown", stop);
    };
  }, [cli]);
  return active ? (
    <div
      key={String(cli)}
      aria-hidden="true"
      className="mode-scan"
      data-ascii={cli}
    >
      <div className="scan-window">
        <PortraitLayers />
        <span>{cli ? "will.webp → will.txt" : "will.txt → will.webp"}</span>
      </div>
    </div>
  ) : null;
}
