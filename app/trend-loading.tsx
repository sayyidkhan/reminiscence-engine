import type { CSSProperties } from "react";

const petals = Array.from({ length: 84 }, (_, index) => {
  const column = (index * 43 % 101) / 100;
  const side = Math.abs(column - 0.5) * 2;
  const depth = (index * 71 % 97) / 96;

  return {
    "--petal-x": `${column * 100}%`,
    "--petal-y": `${5 + depth * (11 + 66 * side ** 2)}%`,
    "--petal-size": `${2 + index % 5}px`,
    "--petal-delay": `${-index % 11}s`,
    "--petal-duration": `${4 + index % 7}s`,
    "--petal-color": ["#f4a3d9", "#a984ff", "#ffc6a6"][index % 3],
  } as CSSProperties;
});

export function TrendLoading() {
  return (
    <div className="trend-loading" role="status" aria-live="polite">
      <div className="trend-loading-canopy" aria-hidden="true">
        {petals.map((style, index) => <i key={index} style={style} />)}
      </div>
      <div className="trend-loading-copy">
        <span className="trend-loading-light" aria-hidden="true" />
        <p>Opening the archive</p>
        <span>Loading trends…</span>
      </div>
    </div>
  );
}
