import type { ProjectItem } from "@/data/portfolio";

export interface StaticBotanicalBackdropProps {
  project: ProjectItem;
}

export function StaticBotanicalBackdrop({
  project,
}: StaticBotanicalBackdropProps) {
  const b = project.biome;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ backgroundColor: b.skyTop }}
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full select-none"
        fill="none"
      >
        {/* Horizon sky & misty lake band */}
        <rect width="1440" height="520" fill={b.skyHorizon} fillOpacity="0.65" />
        <path
          d="M0 470 L180 390 L330 435 L510 240 L635 375 L760 285 L930 420 L1120 220 L1275 395 L1440 350 L1440 530 L0 530 Z"
          fill={b.mountainFar}
        />
        <path
          d="M0 510 Q260 430 520 485 T1040 465 T1440 495 L1440 560 L0 560 Z"
          fill={b.mountainMid}
        />
        <rect y="515" width="1440" height="48" fill={b.lakeMist} />

        {/* Horizon embedded project title */}
        <text
          x="720"
          y="505"
          textAnchor="middle"
          className="font-display text-[84px] font-semibold"
          fill={b.uiAccent}
          fillOpacity="0.88"
        >
          {project.horizonTitle}
        </text>

        {/* Lush meadow & flanking trees */}
        <rect y="545" width="1440" height="355" fill={b.grassBase} />
        <path
          d="M0 560 Q360 535 720 555 T1440 548 L1440 900 L0 900 Z"
          fill={b.grassTip}
          fillOpacity="0.68"
        />

        {/* Flanking tree silhouettes */}
        <g fill={b.treeCanopy} fillOpacity="0.85">
          <circle cx="120" cy="485" r="95" />
          <circle cx="235" cy="515" r="72" />
          <circle cx="1320" cy="475" r="105" />
          <circle cx="1195" cy="512" r="76" />
        </g>

        {/* Clear Center Garden Path */}
        <path
          d="M545 900 C615 760 668 640 694 548 L746 548 C772 640 825 760 895 900 Z"
          fill={b.pathColor}
        />

        {/* Scattered meadow blossoms on both sides of the center path */}
        <g fill={b.petalPrimary}>
          <circle cx="310" cy="645" r="8" />
          <circle cx="395" cy="705" r="10" />
          <circle cx="465" cy="635" r="7" />
          <circle cx="255" cy="765" r="11" />
          <circle cx="490" cy="785" r="9" />
          <circle cx="975" cy="640" r="8" />
          <circle cx="1065" cy="712" r="10" />
          <circle cx="1155" cy="655" r="8" />
          <circle cx="945" cy="790" r="9" />
          <circle cx="1210" cy="775" r="11" />
        </g>
      </svg>
    </div>
  );
}
