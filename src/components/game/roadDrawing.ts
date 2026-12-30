/**
 * Road Drawing System - Renders isometric roads with lane markings, sidewalks, and traffic features
 * Extracted from CanvasIsometricGrid for better maintainability
 */

import { isJunction } from '@/lib/roadWidth';
import { TILE_WIDTH, TILE_HEIGHT } from './types';
import {
  TRAFFIC_LIGHT_MIN_ZOOM,
  DIRECTION_ARROWS_MIN_ZOOM,
  MEDIAN_PLANTS_MIN_ZOOM,
  LANE_MARKINGS_MIN_ZOOM,
  SIDEWALK_MIN_ZOOM,
  SIDEWALK_MIN_ZOOM_MOBILE,
} from './constants';
import {
  analyzeMergedRoad,
  getTrafficLightState,
  drawTrafficLight,
  drawCrosswalks,
  ROAD_COLORS,
} from './trafficSystem';
import { Tile } from '@/types/game';

// ============================================================================
// Types
// ============================================================================

/** Result of analyzing merged road configuration */
export type MergedRoadInfo = ReturnType<typeof analyzeMergedRoad>;

/** Options for road drawing that come from component state */
export interface RoadDrawingOptions {
  /** Function to check if a tile has a road/bridge */
  hasRoad: (gridX: number, gridY: number) => boolean;
  /** Function to get cached merge analysis for a tile */
  getMergeInfo: (gridX: number, gridY: number) => MergedRoadInfo;
  /** Whether a tile has been painted as turnpike */
  isTurnpike?: (gridX: number, gridY: number) => boolean;
  /** Is the app in mobile mode */
  isMobile: boolean;
  /** Is the user currently panning */
  isPanning: boolean;
  /** Is the user currently pinch-zooming */
  isPinchZooming: boolean;
  /** Current traffic light timer value */
  trafficLightTimer: number;
}

// ============================================================================
// Road Drawing
// ============================================================================

/**
 * Draw a sophisticated road tile with merged avenues/highways, traffic lights, and proper lane directions
 */
export function drawRoad(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  gridX: number,
  gridY: number,
  currentZoom: number,
  options: RoadDrawingOptions
): void {
  const { hasRoad, getMergeInfo, isMobile, isPanning, isPinchZooming, trafficLightTimer } = options;

  const w = TILE_WIDTH;
  const h = TILE_HEIGHT;
  const cx = x + w / 2;
  const cy = y + h / 2;

  // Check adjacency (in isometric coordinates)
  const north = hasRoad(gridX - 1, gridY);  // top-left edge
  const east = hasRoad(gridX, gridY - 1);   // top-right edge
  const south = hasRoad(gridX + 1, gridY);  // bottom-right edge
  const west = hasRoad(gridX, gridY + 1);   // bottom-left edge

  // Analyze if this road is part of a merged avenue/highway (CACHED for performance)
  const mergeInfo = getMergeInfo(gridX, gridY);

  if (mergeInfo.type !== 'single') {
    drawWideRoad(ctx, x, y, gridX, gridY, currentZoom, mergeInfo, options);
    return;
  }

  const laneWidthRatio = 0.14;
  const roadW = w * laneWidthRatio;

  // Sidewalk configuration
  const sidewalkWidth = w * 0.08;
  const sidewalkColor = ROAD_COLORS.SIDEWALK;
  const curbColor = ROAD_COLORS.CURB;

  // Edge stop distance - keep at or below 1.0 to avoid road surfaces overlapping adjacent tile sidewalks
  const edgeStop = 0.98;

  // Calculate edge midpoints
  const northEdgeX = x + w * 0.25;
  const northEdgeY = y + h * 0.25;
  const eastEdgeX = x + w * 0.75;
  const eastEdgeY = y + h * 0.25;
  const southEdgeX = x + w * 0.75;
  const southEdgeY = y + h * 0.75;
  const westEdgeX = x + w * 0.25;
  const westEdgeY = y + h * 0.75;

  // Direction vectors
  const northDx = (northEdgeX - cx) / Math.hypot(northEdgeX - cx, northEdgeY - cy);
  const northDy = (northEdgeY - cy) / Math.hypot(northEdgeX - cx, northEdgeY - cy);
  const eastDx = (eastEdgeX - cx) / Math.hypot(eastEdgeX - cx, eastEdgeY - cy);
  const eastDy = (eastEdgeY - cy) / Math.hypot(eastEdgeX - cx, eastEdgeY - cy);
  const southDx = (southEdgeX - cx) / Math.hypot(southEdgeX - cx, southEdgeY - cy);
  const southDy = (southEdgeY - cy) / Math.hypot(southEdgeX - cx, southEdgeY - cy);
  const westDx = (westEdgeX - cx) / Math.hypot(westEdgeX - cx, westEdgeY - cy);
  const westDy = (westEdgeY - cy) / Math.hypot(westEdgeX - cx, westEdgeY - cy);

  const getPerp = (dx: number, dy: number) => ({ nx: -dy, ny: dx });

  // Diamond corners
  const topCorner = { x: x + w / 2, y: y };
  const rightCorner = { x: x + w, y: y + h / 2 };
  const bottomCorner = { x: x + w / 2, y: y + h };
  const leftCorner = { x: x, y: y + h / 2 };

  // ============================================
  // DRAW SIDEWALKS (only on outer edges of merged roads)
  // ============================================
  // Use mobile-specific zoom threshold (lower = visible when more zoomed out)
  const sidewalkMinZoom = isMobile ? SIDEWALK_MIN_ZOOM_MOBILE : SIDEWALK_MIN_ZOOM;
  const showSidewalks = currentZoom >= sidewalkMinZoom;

  const drawSidewalkEdge = (
    startX: number, startY: number,
    endX: number, endY: number,
    inwardDx: number, inwardDy: number,
    shortenStart: boolean = false,
    shortenEnd: boolean = false
  ) => {
    const swWidth = sidewalkWidth;
    const shortenDist = swWidth * 0.707;

    const edgeDx = endX - startX;
    const edgeDy = endY - startY;
    const edgeLen = Math.hypot(edgeDx, edgeDy);
    const edgeDirX = edgeDx / edgeLen;
    const edgeDirY = edgeDy / edgeLen;

    let actualStartX = startX, actualStartY = startY;
    let actualEndX = endX, actualEndY = endY;

    if (shortenStart && edgeLen > shortenDist * 2) {
      actualStartX = startX + edgeDirX * shortenDist;
      actualStartY = startY + edgeDirY * shortenDist;
    }
    if (shortenEnd && edgeLen > shortenDist * 2) {
      actualEndX = endX - edgeDirX * shortenDist;
      actualEndY = endY - edgeDirY * shortenDist;
    }

    ctx.strokeStyle = curbColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(actualStartX, actualStartY);
    ctx.lineTo(actualEndX, actualEndY);
    ctx.stroke();

    ctx.fillStyle = sidewalkColor;
    ctx.beginPath();
    ctx.moveTo(actualStartX, actualStartY);
    ctx.lineTo(actualEndX, actualEndY);
    ctx.lineTo(actualEndX + inwardDx * swWidth, actualEndY + inwardDy * swWidth);
    ctx.lineTo(actualStartX + inwardDx * swWidth, actualStartY + inwardDy * swWidth);
    ctx.closePath();
    ctx.fill();
  };

  // Draw sidewalks on edges without roads (only on outer edges for merged roads)
  if (showSidewalks && !north) {
    drawSidewalkEdge(leftCorner.x, leftCorner.y, topCorner.x, topCorner.y, 0.707, 0.707, !west, !east);
  }
  if (showSidewalks && !east) {
    drawSidewalkEdge(topCorner.x, topCorner.y, rightCorner.x, rightCorner.y, -0.707, 0.707, !north, !south);
  }
  if (showSidewalks && !south) {
    drawSidewalkEdge(rightCorner.x, rightCorner.y, bottomCorner.x, bottomCorner.y, -0.707, -0.707, !east, !west);
  }
  if (showSidewalks && !west) {
    drawSidewalkEdge(bottomCorner.x, bottomCorner.y, leftCorner.x, leftCorner.y, 0.707, -0.707, !south, !north);
  }

  // Corner sidewalk pieces
  const swWidth = sidewalkWidth;
  const shortenDist = swWidth * 0.707;
  ctx.fillStyle = sidewalkColor;

  const getShortenedInnerEndpoint = (cornerX: number, cornerY: number, otherCornerX: number, otherCornerY: number, inwardDx: number, inwardDy: number) => {
    const edgeDx = cornerX - otherCornerX;
    const edgeDy = cornerY - otherCornerY;
    const edgeLen = Math.hypot(edgeDx, edgeDy);
    const edgeDirX = edgeDx / edgeLen;
    const edgeDirY = edgeDy / edgeLen;
    const shortenedOuterX = cornerX - edgeDirX * shortenDist;
    const shortenedOuterY = cornerY - edgeDirY * shortenDist;
    return { x: shortenedOuterX + inwardDx * swWidth, y: shortenedOuterY + inwardDy * swWidth };
  };

  // Draw corner pieces only for outer edges (when zoomed in enough)
  if (showSidewalks && !north && !east) {
    const northInner = getShortenedInnerEndpoint(topCorner.x, topCorner.y, leftCorner.x, leftCorner.y, 0.707, 0.707);
    const eastInner = getShortenedInnerEndpoint(topCorner.x, topCorner.y, rightCorner.x, rightCorner.y, -0.707, 0.707);
    ctx.beginPath();
    ctx.moveTo(topCorner.x, topCorner.y);
    ctx.lineTo(northInner.x, northInner.y);
    ctx.lineTo(eastInner.x, eastInner.y);
    ctx.closePath();
    ctx.fill();
  }
  if (showSidewalks && !east && !south) {
    const eastInner = getShortenedInnerEndpoint(rightCorner.x, rightCorner.y, topCorner.x, topCorner.y, -0.707, 0.707);
    const southInner = getShortenedInnerEndpoint(rightCorner.x, rightCorner.y, bottomCorner.x, bottomCorner.y, -0.707, -0.707);
    ctx.beginPath();
    ctx.moveTo(rightCorner.x, rightCorner.y);
    ctx.lineTo(eastInner.x, eastInner.y);
    ctx.lineTo(southInner.x, southInner.y);
    ctx.closePath();
    ctx.fill();
  }
  if (showSidewalks && !south && !west) {
    const southInner = getShortenedInnerEndpoint(bottomCorner.x, bottomCorner.y, rightCorner.x, rightCorner.y, -0.707, -0.707);
    const westInner = getShortenedInnerEndpoint(bottomCorner.x, bottomCorner.y, leftCorner.x, leftCorner.y, 0.707, -0.707);
    ctx.beginPath();
    ctx.moveTo(bottomCorner.x, bottomCorner.y);
    ctx.lineTo(southInner.x, southInner.y);
    ctx.lineTo(westInner.x, westInner.y);
    ctx.closePath();
    ctx.fill();
  }
  if (showSidewalks && !west && !north) {
    const westInner = getShortenedInnerEndpoint(leftCorner.x, leftCorner.y, bottomCorner.x, bottomCorner.y, 0.707, -0.707);
    const northInner = getShortenedInnerEndpoint(leftCorner.x, leftCorner.y, topCorner.x, topCorner.y, 0.707, 0.707);
    ctx.beginPath();
    ctx.moveTo(leftCorner.x, leftCorner.y);
    ctx.lineTo(westInner.x, westInner.y);
    ctx.lineTo(northInner.x, northInner.y);
    ctx.closePath();
    ctx.fill();
  }

  // ============================================
  // DRAW ROAD SURFACE
  // ============================================
  ctx.fillStyle = ROAD_COLORS.ASPHALT;

  // Draw road segments
  if (north) {
    const stopX = cx + (northEdgeX - cx) * edgeStop;
    const stopY = cy + (northEdgeY - cy) * edgeStop;
    const perp = getPerp(northDx, northDy);
    const halfWidth = roadW * 0.5;
    ctx.beginPath();
    ctx.moveTo(cx + perp.nx * halfWidth, cy + perp.ny * halfWidth);
    ctx.lineTo(stopX + perp.nx * halfWidth, stopY + perp.ny * halfWidth);
    ctx.lineTo(stopX - perp.nx * halfWidth, stopY - perp.ny * halfWidth);
    ctx.lineTo(cx - perp.nx * halfWidth, cy - perp.ny * halfWidth);
    ctx.closePath();
    ctx.fill();
  }

  if (east) {
    const stopX = cx + (eastEdgeX - cx) * edgeStop;
    const stopY = cy + (eastEdgeY - cy) * edgeStop;
    const perp = getPerp(eastDx, eastDy);
    const halfWidth = roadW * 0.5;
    ctx.beginPath();
    ctx.moveTo(cx + perp.nx * halfWidth, cy + perp.ny * halfWidth);
    ctx.lineTo(stopX + perp.nx * halfWidth, stopY + perp.ny * halfWidth);
    ctx.lineTo(stopX - perp.nx * halfWidth, stopY - perp.ny * halfWidth);
    ctx.lineTo(cx - perp.nx * halfWidth, cy - perp.ny * halfWidth);
    ctx.closePath();
    ctx.fill();
  }

  if (south) {
    const stopX = cx + (southEdgeX - cx) * edgeStop;
    const stopY = cy + (southEdgeY - cy) * edgeStop;
    const perp = getPerp(southDx, southDy);
    const halfWidth = roadW * 0.5;
    ctx.beginPath();
    ctx.moveTo(cx + perp.nx * halfWidth, cy + perp.ny * halfWidth);
    ctx.lineTo(stopX + perp.nx * halfWidth, stopY + perp.ny * halfWidth);
    ctx.lineTo(stopX - perp.nx * halfWidth, stopY - perp.ny * halfWidth);
    ctx.lineTo(cx - perp.nx * halfWidth, cy - perp.ny * halfWidth);
    ctx.closePath();
    ctx.fill();
  }

  if (west) {
    const stopX = cx + (westEdgeX - cx) * edgeStop;
    const stopY = cy + (westEdgeY - cy) * edgeStop;
    const perp = getPerp(westDx, westDy);
    const halfWidth = roadW * 0.5;
    ctx.beginPath();
    ctx.moveTo(cx + perp.nx * halfWidth, cy + perp.ny * halfWidth);
    ctx.lineTo(stopX + perp.nx * halfWidth, stopY + perp.ny * halfWidth);
    ctx.lineTo(stopX - perp.nx * halfWidth, stopY - perp.ny * halfWidth);
    ctx.lineTo(cx - perp.nx * halfWidth, cy - perp.ny * halfWidth);
    ctx.closePath();
    ctx.fill();
  }

  // Center intersection
  const centerSize = roadW * 1.4;
  ctx.beginPath();
  ctx.moveTo(cx, cy - centerSize);
  ctx.lineTo(cx + centerSize, cy);
  ctx.lineTo(cx, cy + centerSize);
  ctx.lineTo(cx - centerSize, cy);
  ctx.closePath();
  ctx.fill();

  // Interior sidewalk corners - small isometric diamonds at corners where two roads meet
  // Each corner drawn independently based on its two adjacent road directions
  if (showSidewalks) {
    ctx.fillStyle = sidewalkColor;
    const cs = swWidth * 0.8;
    const isFourWay = north && east && south && west;

    // Top corner - draw if north AND east both have roads
    if (north && east) {
      ctx.beginPath();
      ctx.moveTo(topCorner.x, topCorner.y);
      ctx.lineTo(topCorner.x - cs, topCorner.y + cs * 0.5);
      ctx.lineTo(topCorner.x, topCorner.y + cs);
      ctx.lineTo(topCorner.x + cs, topCorner.y + cs * 0.5);
      ctx.closePath();
      ctx.fill();
    }

    // Right corner - draw if east AND south both have roads
    if (east && south) {
      ctx.beginPath();
      ctx.moveTo(rightCorner.x, rightCorner.y);
      if (isFourWay) {
        // At 4-way intersections, use rotated shape (tall/narrow)
        ctx.lineTo(rightCorner.x - cs * 0.625, rightCorner.y - cs * 1.25);
        ctx.lineTo(rightCorner.x - cs * 1.25, rightCorner.y);
        ctx.lineTo(rightCorner.x - cs * 0.625, rightCorner.y + cs * 1.25);
      } else {
        // At T-intersections/corners, use flat shape
        ctx.lineTo(rightCorner.x - cs, rightCorner.y - cs * 0.5);
        ctx.lineTo(rightCorner.x - cs * 2, rightCorner.y);
        ctx.lineTo(rightCorner.x - cs, rightCorner.y + cs * 0.5);
      }
      ctx.closePath();
      ctx.fill();
    }

    // Bottom corner - draw if south AND west both have roads
    if (south && west) {
      ctx.beginPath();
      ctx.moveTo(bottomCorner.x, bottomCorner.y);
      ctx.lineTo(bottomCorner.x + cs, bottomCorner.y - cs * 0.5);
      ctx.lineTo(bottomCorner.x, bottomCorner.y - cs);
      ctx.lineTo(bottomCorner.x - cs, bottomCorner.y - cs * 0.5);
      ctx.closePath();
      ctx.fill();
    }

    // Left corner - draw if west AND north both have roads
    if (west && north) {
      ctx.beginPath();
      ctx.moveTo(leftCorner.x, leftCorner.y);
      if (isFourWay) {
        // At 4-way intersections, use rotated shape (tall/narrow)
        ctx.lineTo(leftCorner.x + cs * 0.625, leftCorner.y - cs * 1.25);
        ctx.lineTo(leftCorner.x + cs * 1.25, leftCorner.y);
        ctx.lineTo(leftCorner.x + cs * 0.625, leftCorner.y + cs * 1.25);
      } else {
        // At T-intersections/corners, use flat shape
        ctx.lineTo(leftCorner.x + cs, leftCorner.y - cs * 0.5);
        ctx.lineTo(leftCorner.x + cs * 2, leftCorner.y);
        ctx.lineTo(leftCorner.x + cs, leftCorner.y + cs * 0.5);
      }
      ctx.closePath();
      ctx.fill();
    }
  }

  // ============================================
  // DRAW LANE MARKINGS AND MEDIANS
  // ============================================
  if (currentZoom >= LANE_MARKINGS_MIN_ZOOM) {
    const connectionCount = Number(north) + Number(east) + Number(south) + Number(west);
    const isIntersection = isJunction(hasRoad, gridX, gridY);

    // Draw yellow center dashes for non-intersection roads only
    // Skip if this tile IS an intersection (3+ adjacent roads)
    if (!isIntersection) {
      ctx.strokeStyle = ROAD_COLORS.CENTER_LINE;
      ctx.lineWidth = 0.8;
      ctx.setLineDash([1.5, 2]);
      ctx.lineCap = 'round';

      // Helper to check if adjacent tile is an intersection
      const isAdjIntersection = (adjX: number, adjY: number): boolean => isJunction(hasRoad, adjX, adjY);

      // Line stops before sidewalk markers if approaching intersection, otherwise extends
      const markingOverlap = 8;
      const markingStartOffset = 0;
      const stopBeforeCrosswalk = 0.58; // Stop at 58% toward edge - just before sidewalk corner markers

      if (north) {
        const adjIsIntersection = isAdjIntersection(gridX - 1, gridY);
        if (adjIsIntersection) {
          // Stop before crosswalk
          const stopX = cx + (northEdgeX - cx) * stopBeforeCrosswalk;
          const stopY = cy + (northEdgeY - cy) * stopBeforeCrosswalk;
          ctx.beginPath();
          ctx.moveTo(cx + northDx * markingStartOffset, cy + northDy * markingStartOffset);
          ctx.lineTo(stopX, stopY);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(cx + northDx * markingStartOffset, cy + northDy * markingStartOffset);
          ctx.lineTo(northEdgeX + northDx * markingOverlap, northEdgeY + northDy * markingOverlap);
          ctx.stroke();
        }
      }
      if (east) {
        const adjIsIntersection = isAdjIntersection(gridX, gridY - 1);
        if (adjIsIntersection) {
          const stopX = cx + (eastEdgeX - cx) * stopBeforeCrosswalk;
          const stopY = cy + (eastEdgeY - cy) * stopBeforeCrosswalk;
          ctx.beginPath();
          ctx.moveTo(cx + eastDx * markingStartOffset, cy + eastDy * markingStartOffset);
          ctx.lineTo(stopX, stopY);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(cx + eastDx * markingStartOffset, cy + eastDy * markingStartOffset);
          ctx.lineTo(eastEdgeX + eastDx * markingOverlap, eastEdgeY + eastDy * markingOverlap);
          ctx.stroke();
        }
      }
      if (south) {
        const adjIsIntersection = isAdjIntersection(gridX + 1, gridY);
        if (adjIsIntersection) {
          const stopX = cx + (southEdgeX - cx) * stopBeforeCrosswalk;
          const stopY = cy + (southEdgeY - cy) * stopBeforeCrosswalk;
          ctx.beginPath();
          ctx.moveTo(cx + southDx * markingStartOffset, cy + southDy * markingStartOffset);
          ctx.lineTo(stopX, stopY);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(cx + southDx * markingStartOffset, cy + southDy * markingStartOffset);
          ctx.lineTo(southEdgeX + southDx * markingOverlap, southEdgeY + southDy * markingOverlap);
          ctx.stroke();
        }
      }
      if (west) {
        const adjIsIntersection = isAdjIntersection(gridX, gridY + 1);
        if (adjIsIntersection) {
          const stopX = cx + (westEdgeX - cx) * stopBeforeCrosswalk;
          const stopY = cy + (westEdgeY - cy) * stopBeforeCrosswalk;
          ctx.beginPath();
          ctx.moveTo(cx + westDx * markingStartOffset, cy + westDy * markingStartOffset);
          ctx.lineTo(stopX, stopY);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(cx + westDx * markingStartOffset, cy + westDy * markingStartOffset);
          ctx.lineTo(westEdgeX + westDx * markingOverlap, westEdgeY + westDy * markingOverlap);
          ctx.stroke();
        }
      }

      ctx.setLineDash([]);
      ctx.lineCap = 'butt';
    }
    
    // ============================================
    // DRAW CROSSWALKS (on tiles adjacent to real intersections with traffic lights)
    // ============================================
    drawCrosswalks({
      ctx,
      x,
      y,
      gridX,
      gridY,
      zoom: currentZoom,
      roadW,
      adj: { north, east, south, west },
      hasRoad,
    });

    // ============================================
    // DRAW TRAFFIC LIGHTS AT INTERSECTIONS
    // ============================================
    // PERF: Skip traffic lights during mobile panning/zooming for better performance
    const skipTrafficLights = isMobile && (isPanning || isPinchZooming);
    if (isIntersection && currentZoom >= TRAFFIC_LIGHT_MIN_ZOOM && !skipTrafficLights) {
      const lightState = getTrafficLightState(trafficLightTimer);

      // Draw traffic lights at corners where roads meet
      // Position them at the corners of the intersection
      if (north && west) {
        drawTrafficLight(ctx, x, y, lightState, 'nw', currentZoom);
      }
      if (north && east) {
        drawTrafficLight(ctx, x, y, lightState, 'ne', currentZoom);
      }
      if (south && west) {
        drawTrafficLight(ctx, x, y, lightState, 'sw', currentZoom);
      }
      if (south && east) {
        drawTrafficLight(ctx, x, y, lightState, 'se', currentZoom);
      }
    }
  }

  if (options.isTurnpike?.(gridX, gridY)) {
    drawTurnpikeStripe(ctx, x, y, gridX, gridY, options.isTurnpike);
  }
}

// ============================================================================
// Turnpike paint and wide roads
// ============================================================================

const TURNPIKE_COLOR = '#f59e0b';

function edgeMidpoints(x: number, y: number) {
  const w = TILE_WIDTH;
  const h = TILE_HEIGHT;
  return {
    north: { x: x + w * 0.25, y: y + h * 0.25, dx: -1, dy: 0 },
    east: { x: x + w * 0.75, y: y + h * 0.25, dx: 0, dy: -1 },
    south: { x: x + w * 0.75, y: y + h * 0.75, dx: 1, dy: 0 },
    west: { x: x + w * 0.25, y: y + h * 0.75, dx: 0, dy: 1 },
  };
}

/** Amber stripe along the way the turnpike runs, drawn on top of the road. */
function drawTurnpikeStripe(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  gridX: number,
  gridY: number,
  isTurnpike: (gx: number, gy: number) => boolean,
  only?: 'x' | 'y'
): void {
  const cx = x + TILE_WIDTH / 2;
  const cy = y + TILE_HEIGHT / 2;
  ctx.strokeStyle = TURNPIKE_COLOR;
  ctx.fillStyle = TURNPIKE_COLOR;
  ctx.lineWidth = 3;
  ctx.setLineDash([]);
  for (const e of Object.values(edgeMidpoints(x, y))) {
    if (only && (only === 'x') !== (e.dx !== 0)) continue;
    if (!isTurnpike(gridX + e.dx, gridY + e.dy)) continue;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(e.x, e.y);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

/** One tile of a boulevard or highway: paved edge to edge, lanes running along the road. */
function drawWideRoad(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  gridX: number,
  gridY: number,
  zoom: number,
  info: MergedRoadInfo,
  options: RoadDrawingOptions
): void {
  const { hasRoad, isTurnpike, trafficLightTimer } = options;
  const w = TILE_WIDTH;
  const h = TILE_HEIGHT;
  const top = { x: x + w / 2, y };
  const right = { x: x + w, y: y + h / 2 };
  const bottom = { x: x + w / 2, y: y + h };
  const left = { x, y: y + h / 2 };
  const centre = { x: x + w / 2, y: y + h / 2 };
  type Point = { x: number; y: number };
  const polygon = (colour: string, points: Point[]) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
    ctx.fill();
  };
  const towardCentre = (p: Point, t: number) => ({ x: p.x + (centre.x - p.x) * t, y: p.y + (centre.y - p.y) * t });

  polygon(info.type === 'highway' ? '#3d3d3d' : '#454545', [top, right, bottom, left]);

  // Sidewalk wherever the neighbouring tile isn't road
  const sides: [number, number, Point, Point][] = [
    [-1, 0, left, top],
    [0, -1, top, right],
    [1, 0, right, bottom],
    [0, 1, bottom, left],
  ];
  for (const [dx, dy, a, b] of sides) {
    if (!hasRoad(gridX + dx, gridY + dy)) {
      polygon(ROAD_COLORS.SIDEWALK, [a, b, towardCentre(b, 0.2), towardCentre(a, 0.2)]);
    }
  }

  const alongX = info.orientation === 'ns';
  const junction = isJunction(hasRoad, gridX, gridY);

  if (zoom >= LANE_MARKINGS_MIN_ZOOM && !junction) {
    // A line running with the road, "across" tiles-widths from the low side of this tile
    const between = (p: Point, q: Point, t: number) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
    const lane = (across: number, offsetY = 0) => {
      const start = between(top, alongX ? left : right, across);
      const end = alongX ? between(right, bottom, across) : between(left, bottom, across);
      ctx.beginPath();
      ctx.moveTo(start.x, start.y + offsetY);
      ctx.lineTo(end.x, end.y + offsetY);
      ctx.stroke();
    };
    const stroke = (across: number, median: boolean) => {
      ctx.strokeStyle = median ? ROAD_COLORS.CENTER_LINE : ROAD_COLORS.LANE_MARKING;
      ctx.lineWidth = median ? 1.2 : 0.6;
      ctx.setLineDash(median ? [] : [3, 4]);
      if (median) {
        lane(across, -1.2);
        lane(across, 1.2);
      } else {
        lane(across);
      }
    };
    // Each tile carries two lanes; the median sits halfway across the whole road
    const middle = info.mergeWidth;
    stroke(0.5, info.positionInMerge * 2 + 1 === middle);
    if (info.positionInMerge > 0) stroke(0, info.positionInMerge * 2 === middle);
    ctx.setLineDash([]);
  }

  if (isTurnpike?.(gridX, gridY)) {
    drawTurnpikeStripe(ctx, x, y, gridX, gridY, isTurnpike, alongX ? 'x' : 'y');
  }

  if (junction && zoom >= TRAFFIC_LIGHT_MIN_ZOOM) {
    const lightState = getTrafficLightState(trafficLightTimer);
    // Only at the outer corners, so a wide crossing doesn't get a forest of lights
    if (info.positionInMerge === 0) drawTrafficLight(ctx, x, y, lightState, alongX ? 'ne' : 'nw', zoom);
    if (info.positionInMerge === info.mergeWidth - 1) drawTrafficLight(ctx, x, y, lightState, alongX ? 'sw' : 'se', zoom);
  }
}

// ============================================================================
// Road Merge Analysis Cache Helper
// ============================================================================

/**
 * Create a cached merge info getter with proper invalidation
 */
export function createMergeInfoCache(
  grid: Tile[][],
  gridSize: number,
  cacheRef: React.MutableRefObject<Map<string, MergedRoadInfo>>,
  cacheVersionRef: React.MutableRefObject<number>,
  gridVersionRef: React.MutableRefObject<number>
): (gx: number, gy: number) => MergedRoadInfo {
  return (gx: number, gy: number): MergedRoadInfo => {
    const currentVersion = gridVersionRef.current;
    if (cacheVersionRef.current !== currentVersion) {
      cacheRef.current.clear();
      cacheVersionRef.current = currentVersion;
    }

    const key = `${gx},${gy}`;
    let info = cacheRef.current.get(key);
    if (!info) {
      info = analyzeMergedRoad(grid, gridSize, gx, gy);
      cacheRef.current.set(key, info);
    }
    return info;
  };
}
