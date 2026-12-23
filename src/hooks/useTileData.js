import { useCallback, useRef, useState } from 'react';
import { tileApi } from '../services/api';

/**
 * Loads allowed tile sizes per area FROM THE BACKEND (TC_TileSizes) - nothing is hard-coded.
 *   standard / wall areas -> GET /api/TileCalculation/tile-sizes/{areaCode}
 *   steps (steps+riser+landing) -> GET /api/TileCalculation/step-riser-sizes
 * Result per area key: { status: 'loading'|'ready'|'error', sizes, dims, stepSizes, riserSizes, landingSizes, message }
 */
export function useTileData() {
  const [data, setData] = useState({});
  const requested = useRef(new Set());

  const ensure = useCallback((area) => {
    if (requested.current.has(area.key)) return;
    requested.current.add(area.key);
    setData((d) => ({ ...d, [area.key]: { status: 'loading' } }));

    const req = area.kind === 'steps'
      ? tileApi.stepRiserSizes().then((r) => ({
        status: 'ready',
        stepSizes: r.stepSizes || [], riserSizes: r.riserSizes || [], landingSizes: r.landingSizes || [],
        dims: { ...(r.landingDimensions || {}), ...(r.riserDimensions || {}), ...(r.stepDimensions || {}) },
      }))
      : tileApi.tileSizes(area.areaCode).then((r) => ({
        status: 'ready', sizes: r.tileSizes || [], dims: r.tileDimensions || {},
      }));

    req
      .then((v) => setData((d) => ({ ...d, [area.key]: v })))
      .catch((e) => {
        requested.current.delete(area.key); // allow retry
        setData((d) => ({ ...d, [area.key]: { status: 'error', message: e.status === 404 ? 'No active tile sizes are configured for this area.' : e.message } }));
      });
  }, []);

  return { data, ensure };
}
