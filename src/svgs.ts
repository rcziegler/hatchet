/** RCZDevelopments 2026 */

export type FacingDirection =
  | "left"
  | "right"
  | "up"
  | "down"
  | "up-left"
  | "up-right"
  | "down-left"
  | "down-right";

function createPlayerSvg(direction: FacingDirection): string {
  const indicatorByDirection: Record<FacingDirection, string> = {
    up: "M18 34 L28 14 L38 34 Z",
    down: "M18 22 L28 42 L38 22 Z",
    left: "M34 18 L14 28 L34 38 Z",
    right: "M22 18 L42 28 L22 38 Z",
    "up-left": "M20 36 L16 20 L36 24 Z",
    "up-right": "M20 24 L40 20 L36 36 Z",
    "down-left": "M16 36 L36 32 L20 20 Z",
    "down-right": "M20 32 L40 36 L36 20 Z",
  };

  const eyeByDirection: Record<FacingDirection, { x: number; y: number }> = {
    up: { x: 28, y: 24 },
    down: { x: 28, y: 32 },
    left: { x: 24, y: 28 },
    right: { x: 32, y: 28 },
    "up-left": { x: 24, y: 24 },
    "up-right": { x: 32, y: 24 },
    "down-left": { x: 24, y: 32 },
    "down-right": { x: 32, y: 32 },
  };

  const eye = eyeByDirection[direction];
  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 56 56">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#60a5fa"/>
        <stop offset="100%" stop-color="#2563eb"/>
      </linearGradient>
    </defs>
    <circle cx="28" cy="28" r="22" fill="url(#g)"/>
    <path d="${indicatorByDirection[direction]}" fill="#e5e7eb"/>
    <circle cx="${eye.x}" cy="${eye.y}" r="4" fill="#111827"/>
  </svg>
`;
}

const treeSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="64" height="80" viewBox="0 0 64 80">
    <rect x="27" y="52" width="10" height="20" rx="2" fill="#8b5a2b"/>
    <circle cx="32" cy="48" r="16" fill="#16a34a"/>
    <circle cx="22" cy="38" r="14" fill="#22c55e"/>
    <circle cx="42" cy="38" r="14" fill="#22c55e"/>
    <circle cx="32" cy="30" r="14" fill="#4ade80"/>
  </svg>
`;

export const getPlayerSvgs = (): Record<FacingDirection, HTMLImageElement> => {
  const directions: FacingDirection[] = [
    "left",
    "right",
    "up",
    "down",
    "up-left",
    "up-right",
    "down-left",
    "down-right",
  ];
  const playerImages = {
    left: new Image(),
    right: new Image(),
    up: new Image(),
    down: new Image(),
    "up-left": new Image(),
    "up-right": new Image(),
    "down-left": new Image(),
    "down-right": new Image(),
  };

  for (const direction of directions) {
    playerImages[direction].src =
      "data:image/svg+xml;charset=utf-8," + encodeURIComponent(createPlayerSvg(direction));
  }

  return playerImages;
};

export const getTreeSvg = (): HTMLImageElement => {
  const treeImage = new Image();
  treeImage.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(treeSvg);    
  
  return treeImage;
};
