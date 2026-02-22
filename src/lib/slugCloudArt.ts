function hashToSeed(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

function createRandom(seed: number): () => number {
  let state = seed || 1;

  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomInRange(random: () => number, min: number, max: number): number {
  return min + (max - min) * random();
}

function randomInt(random: () => number, min: number, max: number): number {
  return Math.floor(randomInRange(random, min, max + 1));
}

const BLUE_PALETTE = [
  "#22d3ee",
  "#38bdf8",
  "#0ea5e9",
  "#60a5fa",
  "#3b82f6",
  "#2563eb",
  "#1d4ed8",
  "#1e40af",
];

const GRADIENT_DIRECTIONS = [
  { x1: "0%", y1: "0%", x2: "100%", y2: "100%" },
  { x1: "0%", y1: "100%", x2: "100%", y2: "0%" },
  { x1: "10%", y1: "0%", x2: "90%", y2: "100%" },
  { x1: "100%", y1: "20%", x2: "0%", y2: "80%" },
];

function createBlobPath(
  random: () => number,
  centerX: number,
  centerY: number,
  baseRadius: number,
  pointsCount = 9,
): string {
  const points: Array<{ x: number; y: number }> = [];

  for (let index = 0; index < pointsCount; index += 1) {
    const angle = (Math.PI * 2 * index) / pointsCount;
    const radius = baseRadius * randomInRange(random, 0.8, 1.18);
    points.push({
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius,
    });
  }

  if (points.length === 0) {
    return "";
  }

  let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)} `;

  for (let index = 0; index < points.length; index += 1) {
    const current = points[index];
    const next = points[(index + 1) % points.length];
    const controlX = current.x.toFixed(1);
    const controlY = current.y.toFixed(1);
    const midX = ((current.x + next.x) / 2).toFixed(1);
    const midY = ((current.y + next.y) / 2).toFixed(1);

    path += `Q ${controlX} ${controlY} ${midX} ${midY} `;
  }

  return `${path}Z`;
}

export function generateCloudSvgMarkup(slug: string): string {
  const seed = hashToSeed(slug);
  const random = createRandom(seed);
  const width = 1200;
  const height = 360;
  const minRadius = 52;
  const maxRadius = 88;
  const blurDeviation = 6;
  const maxRadiusFactor = 1.18;
  const safeInset =
    Math.ceil(maxRadius * maxRadiusFactor + blurDeviation * 2) + 6;

  const blobs = Array.from({ length: 7 }, () => {
    // Keep blobs inside the viewBox so shapes are not visibly clipped on edges.
    const centerX = randomInRange(random, safeInset, width - safeInset);
    const centerY = randomInRange(random, safeInset, height - safeInset);
    const radius = randomInRange(random, minRadius, maxRadius);
    const opacity = randomInRange(random, 0.28, 0.55).toFixed(2);
    const direction = GRADIENT_DIRECTIONS[
      randomInt(random, 0, GRADIENT_DIRECTIONS.length - 1)
    ];
    const startIndex = randomInt(random, 0, 2);
    const middleIndex = randomInt(random, startIndex + 2, 5);
    const endIndex = randomInt(random, middleIndex + 1, BLUE_PALETTE.length - 1);
    return {
      path: createBlobPath(random, centerX, centerY, radius),
      opacity,
      direction,
      colors: [
        BLUE_PALETTE[startIndex],
        BLUE_PALETTE[middleIndex],
        BLUE_PALETTE[endIndex],
      ],
    };
  });

  const gradientsMarkup = blobs
    .map((blob, index) => {
      const gradientId = `blue-grad-${seed}-${index}`;
      return `
    <linearGradient id="${gradientId}" x1="${blob.direction.x1}" y1="${blob.direction.y1}" x2="${blob.direction.x2}" y2="${blob.direction.y2}">
      <stop offset="0%" stop-color="${blob.colors[0]}" />
      <stop offset="48%" stop-color="${blob.colors[1]}" />
      <stop offset="100%" stop-color="${blob.colors[2]}" />
    </linearGradient>`;
    })
    .join("");

  const shapeMarkup = blobs
    .map(
      (blob, index) =>
        `<path d="${blob.path}" fill="url(#blue-grad-${seed}-${index})" opacity="${blob.opacity}" />`,
    )
    .join("");

  return `
<svg viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Abstraktni modry motiv clanku">
  <defs>
    ${gradientsMarkup}
    <filter id="blue-blur-${seed}" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation="6" />
    </filter>
  </defs>
  <rect width="${width}" height="${height}" fill="#ffffff" />
  <g filter="url(#blue-blur-${seed})">
    ${shapeMarkup}
  </g>
</svg>
`.trim();
}
