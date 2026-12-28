import { useId } from "react";
import type { Category } from "../lib/types";
export default function GarmentArt({
  category,
  color = "#d3c8b5",
  className = "",
}: {
  category: Category;
  color?: string;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      className={`garment-art ${className}`}
      viewBox="0 0 200 240"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={id}
          x1="20"
          x2="180"
          y1="40"
          y2="210"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor={color} />
          <stop offset=".5" stopColor={color} />
          <stop offset="1" stopColor="#000" stopOpacity=".24" />
        </linearGradient>
        <filter id={`${id}s`}>
          <feDropShadow dx="2" dy="8" stdDeviation="5" floodOpacity=".12" />
        </filter>
      </defs>
      <g
        fill={`url(#${id})`}
        stroke="#000"
        strokeOpacity=".12"
        strokeWidth="1.2"
        filter={`url(#${id}s)`}
      >
        {["Camisas", "Poleras", "Abrigos"].includes(category) && (
          <>
            <path
              d={
                category === "Poleras"
                  ? "M72 45 48 52 16 91 44 114 60 94 58 199Q100 209 142 199L140 94 156 114 184 91 152 52 128 45Q100 66 72 45Z"
                  : "M74 41 49 52 25 104 15 185 43 192 65 106 59 212Q100 222 141 212L135 106 157 192 185 185 175 104 151 52 126 41 100 53Z"
              }
            />
            {category === "Camisas" && (
              <>
                <path
                  d="m74 41 26 12-15 24-15-23m56-13-26 12 15 24 15-23M100 56v157"
                  fill="none"
                />
                <path d="M115 95h17v23h-17Z" fill="none" />
                {[89, 112, 135, 158, 181].map((y) => (
                  <circle key={y} cx="104" cy={y} r="1.7" fill="#efebe2" />
                ))}
              </>
            )}
            {category === "Abrigos" && (
              <>
                <path
                  d="m74 41 26 12-15 62-17-27 13-12-13-13m58-22-26 12 15 62 17-27-13-12 13-13M100 107v105M67 155l22-5m22 0 22 5"
                  fill="none"
                />
                <circle cx="106" cy="137" r="3" fill="#5f5547" />
                <circle cx="106" cy="163" r="3" fill="#5f5547" />
              </>
            )}
            {category === "Poleras" && (
              <path
                d="M72 45q28 33 56 0M60 95l6 87m74-87-6 87"
                fill="none"
                opacity=".5"
              />
            )}
          </>
        )}
        {["Pantalones", "Shorts"].includes(category) && (
          <>
            <path
              d={
                category === "Shorts"
                  ? "M55 49h90l12 132-48 3-9-76-10 76-48-3Z"
                  : "M55 27h90l8 192-44 2-9-132-9 132-44-2Z"
              }
            />
            <path
              d="M55 43h90M100 44v45M60 48q0 28-9 34m89-34q0 28 9 34"
              fill="none"
            />
            <path d="M64 87l-7 124m79-124 7 124" fill="none" opacity=".18" />
          </>
        )}
        {category === "Vestidos" && (
          <>
            <path d="m78 28-10 43 12 42-41 107q61 15 122 0l-41-107 12-42-10-43-13 3 2 36q-11 8-22 0l2-36Z" />
            <path
              d="M80 113h40M82 127l-22 88m42-88 2 95m15-95 24 88"
              fill="none"
              opacity=".3"
            />
          </>
        )}
        {category === "Zapatos" && (
          <>
            <path d="m47 89 30 4 12 23 45 17q21 10 7 25-50 9-102-9-15-15 8-60Z" />
            <path d="m72 122 32 4 10 25 47 19q22 10 7 25-52 9-105-12-13-15 9-61Z" />
            <path
              d="m42 140 49 12 48-5m-74 26 48 15 53-4M56 106l22 7m-25 2 28 8m0 21 23 8m-26 2 28 9"
              fill="none"
              strokeOpacity=".35"
            />
          </>
        )}
        {category === "Accesorios" && (
          <>
            <path d="M48 96h104l12 105q-64 16-128 0Z" />
            <path
              d="M73 100V73q0-39 27-39t27 39v27"
              fill="none"
              stroke={color}
              strokeWidth="9"
              strokeOpacity="1"
            />
            <path
              d="M49 116h103M62 101l-7 96m83-96 7 96"
              fill="none"
              opacity=".4"
            />
            <rect x="91" y="114" width="18" height="12" rx="2" fill="#bca67f" />
          </>
        )}
      </g>
    </svg>
  );
}
