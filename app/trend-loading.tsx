import type { CSSProperties } from "react";
import "./trend-loading.css";

const petals = Array.from({ length: 18 }, (_, index) => ({
  left: `${(index * 31 + 3) % 100}%`,
  top: `${(index * 43) % 91}%`,
  "--size": `${3 + (index % 5)}px`,
  "--drift": `${(index % 2 ? 1 : -1) * (12 + index * 2)}px`,
  animationDelay: `-${(index * 1.73).toFixed(2)}s`,
  animationDuration: `${8 + index % 6}s`,
}) as CSSProperties);

export function TrendLoading() {
  return (
    <div className="canopy-loading" role="status">
      <div className="canopy-loading-scene" aria-hidden="true" />
      <div className="canopy-loading-petals" aria-hidden="true">
        {petals.map((style, index) => <i key={index} style={style} />)}
      </div>
      <div className="canopy-loading-caption">
        <p>Opening the archive</p>
        <span className="canopy-loading-track" aria-hidden="true" />
      </div>
    </div>
  );
}
