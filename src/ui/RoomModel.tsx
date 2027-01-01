import { useEffect, useState } from "react";
import { project, roomLines, wallFor, type Point, type Scene } from "./roomGeometry";

const TURN_MS = 40_000;

function useSpin() {
  const [angle, setAngle] = useState(0.6);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const elapsed = now - last;
      last = now;
      setAngle((a) => a + (elapsed / TURN_MS) * 2 * Math.PI);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  return angle;
}

const SUN_DIRECTION = { north: [0, -1], east: [1, 0], south: [0, 1], west: [-1, 0] } as const;

export function RoomModel({ scene, label }: { scene: Scene | null; label: string }) {
  const angle = useSpin();
  if (!scene) {
    return (
      <div className="model">
        <p className="dim">Preencha largura e comprimento para montar o quarto.</p>
      </div>
    );
  }
  const radius = Math.hypot(scene.width, scene.length) / 2;
  const half = (radius + 0.6) / 0.85 + 0.2; // sobra para o sol
  const top = -(scene.height * 0.87 + half * 0.5);
  const sunny = scene.orientation && scene.orientation !== "S" && scene.orientation !== "noSun";
  let sun: [number, number] | null = null;
  if (sunny && scene.orientation) {
    const [dx, dz] = SUN_DIRECTION[wallFor(scene.orientation)];
    const at: Point = [dx * (radius + 0.6), scene.height, dz * (radius + 0.6)];
    sun = project(at, angle);
  }
  // No piso, para não ficar por cima do sol.
  const north = project([0, 0, -(scene.length / 2 + 0.35)], angle);
  const viewBox = `${-half} ${top} ${half * 2} ${half * 0.5 - top}`;

  return (
    <div className="model">
      <svg viewBox={viewBox} role="img" aria-label={label}>
        {roomLines(scene).map((line, i) => {
          const [x1, y1] = project(line.from, angle);
          const [x2, y2] = project(line.to, angle);
          return <line key={i} className={line.kind} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
        <text x={north[0]} y={north[1]} fontSize={half * 0.09}>
          N
        </text>
        {sun && (
          <g className="sun" transform={`translate(${sun[0]} ${sun[1]})`}>
            <circle r={half * 0.07} />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1={half * 0.1}
                x2={half * 0.15}
                y1={0}
                y2={0}
                transform={`rotate(${deg})`}
              />
            ))}
          </g>
        )}
      </svg>
      <p className="dim">{label}</p>
    </div>
  );
}
