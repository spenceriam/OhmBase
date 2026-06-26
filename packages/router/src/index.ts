// @ohmbase/router — deterministic orthogonal wire router (BUILD_SPEC §11.4).
export const ROUTER_VERSION = '0.2.0';

export { routeNetlist } from './router';
export { pinPosition, partRects, netRole, WIRE_COLORS } from './geometry';
export type { Pt, Rect, NetRole } from './geometry';
