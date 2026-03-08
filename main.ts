//* RCZDevelopments 2026 */

import { activeKeys } from "./src/handler.ts";
import {
	getPlayerSvgs,
	type FacingDirection,
  getTreeSvg
 } from "./src/svgs.ts"

const NUM_TREES = 5000;
const NUM_LAKES = 10;
const SPEED = 100;
const TRAIL_RESOLUTION_SCALE = 0.35;
const TRAIL_STAMP_RADIUS_WORLD = 14;
const TRAIL_STAMP_STEP_WORLD = 6;
const TRAIL_WEAR_INCREMENT = 0.018;
const TRAIL_BROWN_LIGHT = { r: 190, g: 152, b: 110 };
const TRAIL_BROWN_DARK = { r: 86, g: 54, b: 28 };

const initGame = (): void => {

  // Create Canvas for Game
  const element = document.getElementById("game");
  if (!(element instanceof HTMLCanvasElement)) {
    console.warn("Game canvas #game was not found.");
    return;
  }
  const canvas = element;

  // Panel | Inventory
  const panelElement = document.getElementById("inventory-panel");
  if (!(panelElement instanceof HTMLDivElement)) {
    console.warn("Inventory panel #inventory-panel was not found.");
    return;
  }
  const infoPanel = panelElement;

  const closeInfoPanel = (): void => {
    infoPanel.hidden = true;
    infoPanel.setAttribute("aria-hidden", "true");
  };

  const openInfoPanel = (): void => {
    infoPanel.hidden = false;
    infoPanel.setAttribute("aria-hidden", "false");
  };

  globalThis.addEventListener("keydown", (event) => {
    if (event.key.toLowerCase() !== "i") {
      return;
    }

    event.preventDefault();
    if (infoPanel.hidden) {
      openInfoPanel();
      return;
    }
    closeInfoPanel();
  });

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    console.warn("2D context could not be created.");
    return;
  }
  const context: CanvasRenderingContext2D = ctx;

  const world = {
    width: canvas.width * 10,
    height: canvas.height * 10,
  };

  const miniMap = {
    width: 180,
    height: 104,
    margin: 12,
  };
  const miniMapRevealRadiusWorld = 260;

  const trailCanvas = document.createElement("canvas");
  trailCanvas.width = Math.ceil(world.width * TRAIL_RESOLUTION_SCALE);
  trailCanvas.height = Math.ceil(world.height * TRAIL_RESOLUTION_SCALE);
  const trailCtx = trailCanvas.getContext("2d")!; // non-null assertion since we know this will succeed
  const trailScaleX = trailCanvas.width / world.width;
  const trailScaleY = trailCanvas.height / world.height;
  const trailWearMap = new Float32Array(trailCanvas.width * trailCanvas.height);

  const miniMapFogCanvas = document.createElement("canvas");
  miniMapFogCanvas.width = miniMap.width;
  miniMapFogCanvas.height = miniMap.height;
  const miniMapFogCtx = miniMapFogCanvas.getContext("2d")!; // non-null assertion since we know this will succeed
  miniMapFogCtx.fillStyle = "rgba(5, 8, 16, 0.94)";
  miniMapFogCtx.fillRect(0, 0, miniMap.width, miniMap.height);


  const treeSize = { width: 64, height: 80 };
  const lakes = Array.from({ length: NUM_LAKES }, () => ({
    x: Math.random() * world.width,
    y: Math.random() * world.height,
    radiusX: 120 + Math.random() * 160,
    radiusY: 90 + Math.random() * 140
  }));

function doesTreeOverlapLake(tree: { x: number; y: number; }) {
  for (const lake of lakes) {
    const closestX = Math.max(tree.x, Math.min(lake.x, tree.x + treeSize.width));
    const closestY = Math.max(tree.y, Math.min(lake.y, tree.y + treeSize.height));
    const normalizedX = (closestX - lake.x) / lake.radiusX;
    const normalizedY = (closestY - lake.y) / lake.radiusY;

    if (normalizedX * normalizedX + normalizedY * normalizedY <= 1) {
      return true;
    }
  }

  return false;
}

function generateTrees() {
  const generatedTrees = [];
  let attempts = 0;
  const maxAttempts = NUM_TREES * 40;

  while (generatedTrees.length < NUM_TREES && attempts < maxAttempts) {
    attempts += 1;
    const tree = {
      x: Math.random() * (world.width - treeSize.width),
      y: Math.random() * (world.height - treeSize.height)
    };

    if (doesTreeOverlapLake(tree)) {
      continue;
    }

    generatedTrees.push(tree);
  }

  return generatedTrees.sort((treeA, treeB) => treeA.y - treeB.y);
}

const trees = generateTrees();
  
	const playerImages = getPlayerSvgs();
  const treeImage = getTreeSvg();
	let playerFacingDirection: FacingDirection = "down";

  const player = {
    x: world.width / 2 - 28,
    y: world.height / 2 - 28,
    width: 56,
    height: 56,
    speed: SPEED
  };

  const camera = {
    x: 0,
    y: 0,
    width: canvas.width,
    height: canvas.height,
  };

  function syncCameraToPlayer() {
		camera.x = player.x + player.width / 2 - camera.width / 2;
		camera.y = player.y + player.height / 2 - camera.height / 2;
		camera.x = Math.max(0, Math.min(world.width - camera.width, camera.x));
		camera.y = Math.max(0, Math.min(world.height - camera.height, camera.y));
	}

			function getMiniMapBounds() {
				return {
					x: canvas.width - miniMap.width - miniMap.margin,
					y: miniMap.margin,
					width: miniMap.width,
					height: miniMap.height
				};
			}

			function revealMiniMapAroundPlayer() {
				const scaleX = miniMap.width / world.width;
				const scaleY = miniMap.height / world.height;
				const playerCenterX = player.x + player.width / 2;
				const playerCenterY = player.y + player.height / 2;

				miniMapFogCtx.save();
				miniMapFogCtx.globalCompositeOperation = "destination-out";
				miniMapFogCtx.beginPath();
				miniMapFogCtx.ellipse(
					playerCenterX * scaleX,
					playerCenterY * scaleY,
					miniMapRevealRadiusWorld * scaleX,
					miniMapRevealRadiusWorld * scaleY,
					0,
					0,
					Math.PI * 2
				);
				miniMapFogCtx.fill();
				miniMapFogCtx.restore();
			}

			function stampTrailAtWorld(worldX: number, worldY: number) {
				const trailX = Math.max(0, Math.min(trailCanvas.width - 1, Math.floor(worldX * trailScaleX)));
				const trailY = Math.max(0, Math.min(trailCanvas.height - 1, Math.floor(worldY * trailScaleY)));
				const wearIndex = trailY * trailCanvas.width + trailX;
				const nextWear = Math.min(1, trailWearMap[wearIndex] + TRAIL_WEAR_INCREMENT);
				trailWearMap[wearIndex] = nextWear;

				const red = Math.round(
					TRAIL_BROWN_LIGHT.r + (TRAIL_BROWN_DARK.r - TRAIL_BROWN_LIGHT.r) * nextWear
				);
				const green = Math.round(
					TRAIL_BROWN_LIGHT.g + (TRAIL_BROWN_DARK.g - TRAIL_BROWN_LIGHT.g) * nextWear
				);
				const blue = Math.round(
					TRAIL_BROWN_LIGHT.b + (TRAIL_BROWN_DARK.b - TRAIL_BROWN_LIGHT.b) * nextWear
				);
				const alpha = 0.0008 + nextWear * 0.01;
				trailCtx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha})`;

				trailCtx.beginPath();
				trailCtx.arc(
					worldX * trailScaleX,
					worldY * trailScaleY,
					TRAIL_STAMP_RADIUS_WORLD * ((trailScaleX + trailScaleY) / 2),
					0,
					Math.PI * 2
				);
				trailCtx.fill();
			}

			function stampTrailSegment(startX: number, startY: number, endX: number, endY: number) {
				const distance = Math.hypot(endX - startX, endY - startY);
				const steps = Math.max(1, Math.ceil(distance / TRAIL_STAMP_STEP_WORLD));

				for (let step = 0; step <= steps; step += 1) {
					const progress = step / steps;
					const worldX = startX + (endX - startX) * progress;
					const worldY = startY + (endY - startY) * progress;
					stampTrailAtWorld(worldX, worldY);
				}
			}

			canvas.addEventListener("pointerdown", (event) => {
				const rect = canvas.getBoundingClientRect();
				const canvasX = ((event.clientX - rect.left) / rect.width) * canvas.width;
				const canvasY = ((event.clientY - rect.top) / rect.height) * canvas.height;

				const miniMapBounds = getMiniMapBounds();
				const isInMiniMap =
					canvasX >= miniMapBounds.x &&
					canvasX <= miniMapBounds.x + miniMapBounds.width &&
					canvasY >= miniMapBounds.y &&
					canvasY <= miniMapBounds.y + miniMapBounds.height;

				if (!isInMiniMap) {
					return;
				}

				const normalizedX = (canvasX - miniMapBounds.x) / miniMapBounds.width;
				const normalizedY = (canvasY - miniMapBounds.y) / miniMapBounds.height;
				const worldX = normalizedX * world.width;
				const worldY = normalizedY * world.height;

				player.x = worldX - player.width / 2;
				player.y = worldY - player.height / 2;
				player.x = Math.max(0, Math.min(world.width - player.width, player.x));
				player.y = Math.max(0, Math.min(world.height - player.height, player.y));
				syncCameraToPlayer();
			});

  let lastFrameTime = performance.now();

			function update(deltaSeconds: number) {
				const previousCenterX = player.x + player.width / 2;
				const previousCenterY = player.y + player.height / 2;

				let horizontal = 0;
				let vertical = 0;

				if (activeKeys.has("a")) {
					horizontal -= 1;
				}
				if (activeKeys.has("d")) {
					horizontal += 1;
				}
				if (activeKeys.has("w")) {
					vertical -= 1;
				}
				if (activeKeys.has("s")) {
					vertical += 1;
				}

				if (horizontal !== 0 || vertical !== 0) {
					if (horizontal !== 0 && vertical !== 0) {
						if (horizontal < 0 && vertical < 0) {
							playerFacingDirection = "up-left";
						} else if (horizontal > 0 && vertical < 0) {
							playerFacingDirection = "up-right";
						} else if (horizontal < 0 && vertical > 0) {
							playerFacingDirection = "down-left";
						} else {
							playerFacingDirection = "down-right";
						}
					} else if (horizontal !== 0) {
						playerFacingDirection = horizontal < 0 ? "left" : "right";
					} else {
						playerFacingDirection = vertical < 0 ? "up" : "down";
					}

					const magnitude = Math.hypot(horizontal, vertical);
					const normalizedX = horizontal / magnitude;
					const normalizedY = vertical / magnitude;

					player.x += normalizedX * player.speed * deltaSeconds;
					player.y += normalizedY * player.speed * deltaSeconds;
				}

				player.x = Math.max(0, Math.min(world.width - player.width, player.x));
				player.y = Math.max(0, Math.min(world.height - player.height, player.y));

				const currentCenterX = player.x + player.width / 2;
				const currentCenterY = player.y + player.height / 2;
				if (
					Math.hypot(currentCenterX - previousCenterX, currentCenterY - previousCenterY) > 0.01
				) {
					stampTrailSegment(previousCenterX, previousCenterY, currentCenterX, currentCenterY);
				}

				syncCameraToPlayer();
				revealMiniMapAroundPlayer();
			}

			function render(fps: number) {
				context.clearRect(0, 0, canvas.width, canvas.height);
				context.save();
				context.translate(-camera.x, -camera.y);

				const gridSize = 40;
				context.strokeStyle = "rgba(148, 163, 184, 0.14)";
				context.lineWidth = 1;
				const startX = Math.floor(camera.x / gridSize) * gridSize;
				const endX = camera.x + camera.width;
				for (let x = startX; x <= endX; x += gridSize) {
					context.beginPath();
					context.moveTo(x, camera.y);
					context.lineTo(x, camera.y + camera.height);
					context.stroke();
				}
				const startY = Math.floor(camera.y / gridSize) * gridSize;
				const endY = camera.y + camera.height;
				for (let y = startY; y <= endY; y += gridSize) {
					context.beginPath();
					context.moveTo(camera.x, y);
					context.lineTo(camera.x + camera.width, y);
					context.stroke();
				}

				context.imageSmoothingEnabled = true;
				context.drawImage(trailCanvas, 0, 0, world.width, world.height);

				for (const lake of lakes) {
					const lakeRight = lake.x + lake.radiusX;
					const lakeBottom = lake.y + lake.radiusY;
					const lakeLeft = lake.x - lake.radiusX;
					const lakeTop = lake.y - lake.radiusY;
					const isVisible =
						lakeRight >= camera.x &&
						lakeLeft <= camera.x + camera.width &&
						lakeBottom >= camera.y &&
						lakeTop <= camera.y + camera.height;

					if (!isVisible) {
						continue;
					}

					context.fillStyle = "rgba(56, 189, 248, 0.32)";
					context.beginPath();
					context.ellipse(lake.x, lake.y, lake.radiusX, lake.radiusY, 0, 0, Math.PI * 2);
					context.fill();
					context.strokeStyle = "rgba(186, 230, 253, 0.55)";
					context.lineWidth = 2;
					context.stroke();
				}

				const drawables = [];
				for (const tree of trees) {
					const isVisible =
						tree.x + treeSize.width >= camera.x &&
						tree.x <= camera.x + camera.width &&
						tree.y + treeSize.height >= camera.y &&
						tree.y <= camera.y + camera.height;

					if (!isVisible) {
						continue;
					}

					drawables.push({
						type: "tree",
						x: tree.x,
						y: tree.y,
						width: treeSize.width,
						height: treeSize.height,
						sortY: tree.y + treeSize.height
					});
				}

				drawables.push({
					type: "player",
					x: player.x,
					y: player.y,
					width: player.width,
					height: player.height,
					sortY: player.y + player.height
				});

				drawables.sort((itemA, itemB) => itemA.sortY - itemB.sortY);
				for (const drawable of drawables) {
					const image = drawable.type === "player"
						? playerImages[playerFacingDirection]
						: treeImage;
					context.drawImage(image, drawable.x, drawable.y, drawable.width, drawable.height);
				}
				context.restore();

				context.font = "bold 16px system-ui, sans-serif";
				context.textAlign = "left";
				context.textBaseline = "top";
				context.fillStyle = "rgba(10, 20, 40, 0.7)";
				context.fillRect(10, 8, 205, 48);
				context.fillStyle = "#e5e7eb";
				context.fillText(`FPS: ${Math.round(fps)}`, 18, 12);
				context.fillText(`World: ${world.width} x ${world.height}`, 18, 30);

				const miniMapBounds = getMiniMapBounds();
				const miniMapX = miniMapBounds.x;
				const miniMapY = miniMapBounds.y;
				const scaleX = miniMap.width / world.width;
				const scaleY = miniMap.height / world.height;

				context.fillStyle = "rgba(10, 20, 40, 0.72)";
				context.fillRect(miniMapX - 2, miniMapY - 2, miniMap.width + 4, miniMap.height + 4);
				context.fillStyle = "rgba(15, 23, 42, 0.9)";
				context.fillRect(miniMapX, miniMapY, miniMap.width, miniMap.height);

				context.fillStyle = "rgba(34, 197, 94, 0.7)";
				for (const tree of trees) {
					context.fillRect(
						miniMapX + tree.x * scaleX,
						miniMapY + tree.y * scaleY,
						2,
						2
					);
				}

				context.fillStyle = "rgba(56, 189, 248, 0.45)";
				for (const lake of lakes) {
					context.beginPath();
					context.ellipse(
						miniMapX + lake.x * scaleX,
						miniMapY + lake.y * scaleY,
						Math.max(2, lake.radiusX * scaleX),
						Math.max(2, lake.radiusY * scaleY),
						0,
						0,
						Math.PI * 2
					);
					context.fill();
				}

				context.fillStyle = "#60a5fa";
				context.beginPath();
				context.arc(
					miniMapX + (player.x + player.width / 2) * scaleX,
					miniMapY + (player.y + player.height / 2) * scaleY,
					3,
					0,
					Math.PI * 2
				);
				context.fill();

				context.strokeStyle = "rgba(229, 231, 235, 0.95)";
				context.lineWidth = 1;
				context.strokeRect(
					miniMapX + camera.x * scaleX,
					miniMapY + camera.y * scaleY,
					camera.width * scaleX,
					camera.height * scaleY
				);

				context.drawImage(miniMapFogCanvas, miniMapX, miniMapY, miniMap.width, miniMap.height);
				context.strokeStyle = "rgba(229, 231, 235, 0.95)";
				context.lineWidth = 1;
				context.strokeRect(miniMapX, miniMapY, miniMap.width, miniMap.height);
			}


  function frame(timestamp: number): void {
    const deltaTime = timestamp - lastFrameTime;
    lastFrameTime = timestamp;
    const fps = deltaTime > 0 ? 1000 / deltaTime : 0;

    update(deltaTime/1000);
    render(fps);
    requestAnimationFrame(frame);
  }

			let loadedAssets = 0;
			const totalAssets = 9;
			function onAssetLoaded() {
				loadedAssets += 1;
				if (loadedAssets === totalAssets) {
					revealMiniMapAroundPlayer();
					requestAnimationFrame(frame);
				}
			}

			for (const playerImage of Object.values(playerImages)) {
				playerImage.addEventListener("load", onAssetLoaded);
			}
			treeImage.addEventListener("load", onAssetLoaded);
}

// Only run browser code when the DOM exists.
if (typeof document !== "undefined") {
	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", initGame);
	} else {
		initGame();
	}
}
