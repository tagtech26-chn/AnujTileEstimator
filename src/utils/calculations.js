

/** Old: function customRound(value) */
export function customRound(value) {
  const whole = Math.floor(value);
  const dec = value - whole;
  if (dec <= 0.1 && dec >= -0.1) return whole;
  if (dec <= 0.5) return whole + 0.5;
  return Math.ceil(value);
}

/** Old code parsed inputs with parseFloat(...) || 0 */
const num = (v) => parseFloat(v) || 0;
/** Old code parsed step / riser counts with parseInt(...) || 0 */
const int = (v) => parseInt(v) || 0;

/**
 * Old: calculateStandard(form, calc)
 * Used for ROOM, HALL, ELEVATION, PARKING, TERRACE, BALCONY, BATHROOM_FLOOR.
 *
 * @param {object} v   raw input strings: { mode, Length_Ft, Width_Ft, Square_Feet,
 *                     Cutting_Percentage, Tile_Size, Tiles_Per_Box }
 *                     mode: 'dimensions' | 'area'
 * @param {object} tileDimensions  { "600 x 600 mm": { width, height }, ... }
 */
export function calculateStandard(v, tileDimensions = {}) {
  const isDim = v.mode === 'dimensions';
  let baseArea = 0;

  if (isDim) {
    const l = num(v.Length_Ft);
    const w = num(v.Width_Ft);
    baseArea = l * w;
  } else {
    baseArea = num(v.Square_Feet);
  }

  const cutting = num(v.Cutting_Percentage);
  const tileSize = v.Tile_Size;
  const perBox = parseFloat(v.Tiles_Per_Box) || 1;
  const totalArea = baseArea * (1 + cutting / 100);

  let tiles = 0;
  let boxes = 0;
  if (tileSize && tileDimensions[tileSize] && baseArea > 0) {
    const dim = tileDimensions[tileSize];
    const tileArea = dim.width * dim.height;
    tiles = Math.ceil(totalArea / tileArea);
    boxes = Math.ceil(tiles / perBox);
  }

  return { baseArea, totalArea, tiles, boxes, tileSize: tileSize || '' };
}

/**
 * Old: calculateWall(form, calc)
 * Used for KITCHEN_WALL and BATHROOM_WALL.
 *
 * NOTE (preserved old behaviour): the calculation uses Dark + Light + Highlight
 * heights. Wall_Height_Ft ("Total Height") is only validated for presence and
 * saved; it is NOT used in any formula.
 */
export function calculateWall(v, tileDimensions = {}) {
  const width = num(v.Wall_Width_Ft);
  const darkH = num(v.Dark_Height_Ft);
  const lightH = num(v.Light_Height_Ft);
  const highH = num(v.HighLight_Height_Ft);
  const cutting = num(v.Cutting_Percentage);
  const tileSize = v.Tile_Size;
  const perBox = parseFloat(v.Tiles_Per_Box) || 1;

  let darkB = 0;
  let lightB = 0;
  let highB = 0;
  const totalArea = width * darkH + width * lightH + width * highH;

  if (tileSize && tileDimensions[tileSize] && totalArea > 0) {
    const dim = tileDimensions[tileSize];
    const tileArea = dim.width * dim.height;
    const factor = 1 + cutting / 100;

    if (darkH > 0) darkB = Math.ceil((width * darkH * factor) / tileArea / perBox);
    if (lightH > 0) lightB = Math.ceil((width * lightH * factor) / tileArea / perBox);
    if (highH > 0) highB = Math.ceil((width * highH * factor) / tileArea / perBox);
  }

  return {
    // old UI showed `totalArea` in the size chip and
    // `totalArea*(1+cutting/100)` in the "Total Area" result.
    totalArea,
    totalAreaWithCutting: totalArea * (1 + cutting / 100),
    darkBoxes: darkB,
    lightBoxes: lightB,
    highlightBoxes: highB,
    totalBoxes: darkB + lightB + highB,
    tileSize: tileSize || '',
  };
}

/**
 * Old landing tile areas (hard-coded in the old calculateSteps).
 * Deliberately NOT derived from tile dimensions - the old project used these
 * exact values (900x200 => 2.25, not 3.0 * 0.8).
 */
export const LANDING_TILE_AREA = {
  '300x300': 1.0,
  '900x200': 2.25,
  '1200x200': 3.0,
};

/**
 * Old: calculateSteps(form, calc)
 *
 * NOTE (preserved old behaviour):
 *   - Total_Step_Tiles  = number of steps entered
 *   - Total_Riser_Tiles = number of risers entered + landing tiles
 *   - Landing "boxes" shown/saved = landingTiles (ceil(area / tileArea))
 */
export function calculateSteps(v) {
  const steps = int(v.Number_of_Steps);
  const risers = int(v.Number_of_Risers);
  const hasLanding = !!v.Has_Landing;

  let landingArea = 0;
  let landingTiles = 0;

  if (hasLanding) {
    const lLen = num(v.Landing_Length_Ft);
    const lWid = num(v.Landing_Width_Ft);

    let lSize = v.Landing_Tile_Size || '';
    lSize = lSize.replace(/\s+/g, '').replace('mm', '').toLowerCase();

    landingArea = lLen * lWid;

    if (landingArea > 0 && lSize) {
      let tileArea = 0;
      if (lSize === '300x300') tileArea = 1.0;
      else if (lSize === '900x200') tileArea = 2.25;
      else if (lSize === '1200x200') tileArea = 3.0;

      if (tileArea > 0) {
        landingTiles = Math.ceil(landingArea / tileArea);
      }
    }
  }

  const totalRisers = risers + landingTiles;

  return {
    numSteps: steps,
    numRisers: risers,
    stepTiles: steps,
    riserTiles: totalRisers,
    landingArea,
    landingTiles,
    hasLanding,
  };
}

/* ------------------------------------------------------------------------- */
/* Old validateCalculator()                                                   */
/* ------------------------------------------------------------------------- */

/**
 * Returns { fieldName: true } for each invalid field. Empty object => valid.
 * Semantics match the old validateCalculator(): checks are on the raw input
 * string being empty (so "0" passes, exactly like the old `!input.value`).
 */
export function validateEntry(kind, v) {
  const errors = {};
  const positive = (x) => x !== '' && x !== null && x !== undefined && Number.isFinite(Number(x)) && Number(x) > 0;
  const nonnegative = (x) => x === '' || x === null || x === undefined || (Number.isFinite(Number(x)) && Number(x) >= 0);
  const wholePositive = (x) => positive(x) && Number.isInteger(Number(x));
  const wastageValid = nonnegative(v.Cutting_Percentage) && (v.Cutting_Percentage === '' || v.Cutting_Percentage == null || Number(v.Cutting_Percentage) <= 100);
  if (kind === 'standard' || kind === 'wall') {
    if (!v.Tile_Size) errors.Tile_Size = true;
    if (!wholePositive(v.Tiles_Per_Box)) errors.Tiles_Per_Box = true;
    if (!wastageValid) errors.Cutting_Percentage = true;
  }
  if (kind === 'standard') {
    if (v.mode === 'dimensions') {
      if (!positive(v.Length_Ft)) errors.Length_Ft = true;
      if (!positive(v.Width_Ft)) errors.Width_Ft = true;
    } else if (!positive(v.Square_Feet)) errors.Square_Feet = true;
  } else if (kind === 'wall') {
    if (!positive(v.Wall_Width_Ft)) errors.Wall_Width_Ft = true;
    if (!positive(v.Wall_Height_Ft)) errors.Wall_Height_Ft = true;
    for (const key of ['Dark_Height_Ft', 'Light_Height_Ft', 'HighLight_Height_Ft']) {
      if (!nonnegative(v[key])) errors[key] = true;
    }
    const bands = ['Dark_Height_Ft','Light_Height_Ft','HighLight_Height_Ft'].reduce((sum,k) => sum + (Number(v[k]) || 0),0);
    if (bands <= 0 || (positive(v.Wall_Height_Ft) && bands > Number(v.Wall_Height_Ft) + 1e-8)) errors.Wall_Height_Ft = true;
  } else if (kind === 'steps') {
    if (!v.Step_Tile_Size) errors.Step_Tile_Size = true;
    if (!v.Riser_Tile_Size) errors.Riser_Tile_Size = true;
    if (!wholePositive(v.Number_of_Steps)) errors.Number_of_Steps = true;
    if (!wholePositive(v.Number_of_Risers)) errors.Number_of_Risers = true;
    if (v.Has_Landing) {
      if (!v.Landing_Tile_Size) errors.Landing_Tile_Size = true;
      if (!positive(v.Landing_Length_Ft)) errors.Landing_Length_Ft = true;
      if (!positive(v.Landing_Width_Ft)) errors.Landing_Width_Ft = true;
    }
  }
  return errors;
}

/* ------------------------------------------------------------------------- */
/* Old collectFormData() - builds the payload line                            */
/* The old code read the rendered result TEXT (toFixed(2) strings) back with  */
/* parseFloat(...) || null. That behaviour is reproduced exactly.             */
/* ------------------------------------------------------------------------- */

const pf = (x) => parseFloat(x) || null;
const pi = (x) => parseInt(x) || null;
const str = (x) => x || null;

export function buildLinePayload(area, v, tileDimensions = {}) {
  const data = { Calculation_For: area.calcFor };

  if (area.kind === 'steps') {
    const r = calculateSteps(v);
    data.Step_Tile_Size = str(v.Step_Tile_Size);
    data.Riser_Tile_Size = str(v.Riser_Tile_Size);
    data.Number_of_Steps = pi(v.Number_of_Steps);
    data.Number_of_Risers = pi(v.Number_of_Risers);

    data.Total_Step_Tiles = parseInt(String(r.stepTiles)) || 0;
    data.Total_Riser_Tiles = parseInt(String(r.riserTiles)) || 0;

    data.Has_Landing = !!v.Has_Landing;

    if (data.Has_Landing) {
      data.Landing_Tile_Size = str(v.Landing_Tile_Size);
      data.Landing_Length_Ft = pf(v.Landing_Length_Ft);
      data.Landing_Width_Ft = pf(v.Landing_Width_Ft);
      data.Landing_Area_Sqft = parseFloat(r.landingArea.toFixed(2)) || null;
      data.Landing_Boxes = parseFloat(String(r.landingTiles)) || null;
    }
  } else if (area.kind === 'wall') {
    const r = calculateWall(v, tileDimensions);
    data.Tile_Size = str(v.Tile_Size);
    data.Wall_Width_Ft = pf(v.Wall_Width_Ft);
    data.Wall_Height_Ft = pf(v.Wall_Height_Ft);
    data.Dark_Height_Ft = pf(v.Dark_Height_Ft);
    data.Light_Height_Ft = pf(v.Light_Height_Ft);
    data.HighLight_Height_Ft = pf(v.HighLight_Height_Ft);
    data.Tiles_Per_Box = pi(v.Tiles_Per_Box);
    data.Cutting_Percentage = pf(v.Cutting_Percentage);

    data.Total_Sqft_Cutting = parseFloat(r.totalAreaWithCutting.toFixed(2)) || null;
    data.Dark_Boxes = parseFloat(String(r.darkBoxes)) || null;
    data.Light_Boxes = parseFloat(String(r.lightBoxes)) || null;
    data.HighLight_Boxes = parseFloat(String(r.highlightBoxes)) || null;
    data.Wall_Total_Boxes = parseFloat(String(r.totalBoxes)) || null;
  } else {
    const r = calculateStandard(v, tileDimensions);
    data.Tile_Size = str(v.Tile_Size);
    data.Tiles_Per_Box = pi(v.Tiles_Per_Box);
    data.Cutting_Percentage = pf(v.Cutting_Percentage);

    if (v.mode === 'dimensions') {
      data.Length_Ft = pf(v.Length_Ft);
      data.Width_Ft = pf(v.Width_Ft);
      data.Square_Feet = null;
    } else {
      data.Length_Ft = null;
      data.Width_Ft = null;
      data.Square_Feet = pf(v.Square_Feet);
    }

    data.Base_Area_Sqft = parseFloat(r.baseArea.toFixed(2)) || null;
    data.Total_Sqft_Cutting = parseFloat(r.totalArea.toFixed(2)) || null;

    const parsedTiles = parseInt(String(r.tiles));
    data.Required_Tiles = isNaN(parsedTiles) ? null : parsedTiles;
    const parsedBoxes = parseFloat(String(r.boxes));
    data.Required_Boxes = isNaN(parsedBoxes) ? null : parsedBoxes;
  }

  return data;
}

/** Four-wall room estimate. All lengths and areas are in feet / square feet.
 * Tile dimensions are supplied by the existing backend mapping, unchanged.
 * Returns null for invalid inputs; no order quantities are fractional boxes.
 */
export function calculateFourWalls(v, tileDimensions = {}) {
  const read = x => x === '' || x == null ? NaN : Number(x);
  const length = read(v.length), width = read(v.width), height = read(v.height);
  const openings = read(v.openings ?? 0), waste = read(v.waste ?? 0);
  const perBox = read(v.perBox);
  const dim = tileDimensions[v.tileSize];
  if (![length,width,height,openings,waste,perBox].every(Number.isFinite) ||
      length <= 0 || width <= 0 || height <= 0 || openings < 0 ||
      waste < 0 || waste > 100 || !Number.isInteger(perBox) || perBox < 1 ||
      !dim || !(dim.width > 0 && dim.height > 0)) return null;
  const grossArea = 2 * (length + width) * height;
  if (openings >= grossArea) return null;
  const netArea = grossArea - openings;
  const requiredArea = netArea * (1 + waste / 100);
  const tileArea = dim.width * dim.height;
  const tiles = Math.ceil(requiredArea / tileArea);
  const boxes = Math.ceil(tiles / perBox);
  return {grossArea, netArea, requiredArea, tiles, boxes, suppliedTiles:boxes*perBox,
    suppliedArea:boxes*perBox*tileArea};
}
