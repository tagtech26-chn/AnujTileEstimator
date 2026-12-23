/**
 * Calculation area definitions.
 *  - key       : internal id (matches the old `data-area` values)
 *  - calcFor   : value saved into Tile_Calculation_LN.Calculation_For (old values)
 *  - areaCode  : TC_TileSizes.Area_Code used by GET /api/TileCalculation/tile-sizes/{areaCode}
 *  - kind      : 'standard' | 'wall' | 'steps'  (which old calculation group it uses)
 * Allowed tile sizes are NEVER hard-coded here - they come from the backend.
 */
export const AREAS = [
  { key: 'room', label: 'Room', title: 'Room', calcFor: 'ROOM', areaCode: 'TC_ROOM', kind: 'standard', group: 'Floor' },
  { key: 'hall', label: 'Hall', title: 'Hall', calcFor: 'HALL', areaCode: 'TC_HALL', kind: 'standard', group: 'Floor' },
  { key: 'elevation', label: 'Elevation', title: 'Elevation', calcFor: 'ELEVATION', areaCode: 'TC_ELEVATION', kind: 'standard', group: 'Wall' },
  { key: 'parking', label: 'Parking', title: 'Parking', calcFor: 'PARKING', areaCode: 'TC_PARKING', kind: 'standard', group: 'Floor' },
  { key: 'terrace', label: 'Terrace', title: 'Terrace', calcFor: 'TERRACE', areaCode: 'TC_TERRACE', kind: 'standard', group: 'Floor' },
  { key: 'balcony', label: 'Balcony', title: 'Balcony', calcFor: 'BALCONY', areaCode: 'TC_BALCONY', kind: 'standard', group: 'Floor' },
  { key: 'kitchen', label: 'Kitchen Wall', title: 'Kitchen Wall', calcFor: 'KITCHEN_WALL', areaCode: 'TC_KITCHEN', kind: 'wall', group: 'Wall' },
  { key: 'bathroom', label: 'Bathroom Wall', title: 'Bathroom Wall', calcFor: 'BATHROOM_WALL', areaCode: 'TC_BATHROOM', kind: 'wall', group: 'Wall' },
  { key: 'bathroom_floor', label: 'Bathroom Floor', title: 'Bathroom Floor', calcFor: 'BATHROOM_FLOOR', areaCode: 'TC_BATHROOM_FLOOR', kind: 'standard', group: 'Floor' },
  { key: 'steps', label: 'Steps & Riser', title: 'Steps & Riser', calcFor: 'STEPS_RISER', areaCode: 'TC_STEPS', kind: 'steps', group: 'Steps' },
];

export const AREA_BY_KEY = Object.fromEntries(AREAS.map((a) => [a.key, a]));
export const AREA_BY_CALC_FOR = Object.fromEntries(AREAS.map((a) => [a.calcFor, a]));

/** Human label for a saved Calculation_For value */
export function calcForLabel(calcFor) {
  return AREA_BY_CALC_FOR[String(calcFor || '').toUpperCase()]?.label || calcFor || '-';
}
