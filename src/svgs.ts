/** RCZDevelopments 2026 */

const playerSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 56 56">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#60a5fa"/>
        <stop offset="100%" stop-color="#2563eb"/>
      </linearGradient>
    </defs>
    <circle cx="28" cy="28" r="22" fill="url(#g)"/>
    <path d="M18 34 L28 14 L38 34 Z" fill="#e5e7eb"/>
    <circle cx="28" cy="28" r="4" fill="#111827"/>
  </svg>
`;

const treeSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="64" height="80" viewBox="0 0 64 80">
    <rect x="27" y="52" width="10" height="20" rx="2" fill="#8b5a2b"/>
    <circle cx="32" cy="48" r="16" fill="#16a34a"/>
    <circle cx="22" cy="38" r="14" fill="#22c55e"/>
    <circle cx="42" cy="38" r="14" fill="#22c55e"/>
    <circle cx="32" cy="30" r="14" fill="#4ade80"/>
  </svg>
`;

export const getPlayerSvg = (): HTMLImageElement => {
  const playerImage = new Image();
  playerImage.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(playerSvg);  

  return playerImage
}

export const getTreeSvg = (): HTMLImageElement => {
  const treeImage = new Image();
  treeImage.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(treeSvg);    
  
  return treeImage;
}
