import { AREA_BY_CALC_FOR } from './areas';

let seq = 0;
export const newEntryId = () => `e${Date.now().toString(36)}${(seq++).toString(36)}`;

/** Blank raw-input values for a calculator of the given kind */
export function blankValues(kind) {
  if (kind === 'wall') {
    return {
      Tile_Size: '', Wall_Width_Ft: '', Wall_Height_Ft: '',
      Dark_Height_Ft: '', Light_Height_Ft: '', HighLight_Height_Ft: '',
      Tiles_Per_Box: '', Cutting_Percentage: '',
    };
  }
  if (kind === 'steps') {
    return {
      Step_Tile_Size: '', Number_of_Steps: '', Riser_Tile_Size: '', Number_of_Risers: '',
      Has_Landing: false, Landing_Tile_Size: '', Landing_Length_Ft: '', Landing_Width_Ft: '',
    };
  }
  return {
    mode: 'dimensions', Tile_Size: '', Length_Ft: '', Width_Ft: '', Square_Feet: '',
    Tiles_Per_Box: '', Cutting_Percentage: '',
  };
}

// export function newEntry(area, seqNo = 1) {
//   return { id: newEntryId(), areaKey: area.key, seqNo, values: blankValues(area.kind) };
// }

export function newEntry(area, seqNo = 1, roomNo = seqNo, tileNo = 1) {
  return {id: newEntryId(),areaKey: area.key,seqNo,roomNo,tileNo,customName: '',values: blankValues(area.kind),};
}

const s = (x) => (x === null || x === undefined ? '' : String(x));

export function lineToEntry(line, seqNo = 1) {
  const area = AREA_BY_CALC_FOR[String(line.Calculation_For || '').toUpperCase()];
  if (!area) return null;
  const v = blankValues(area.kind);

  if (area.kind === 'standard') {
    v.Tile_Size = s(line.Tile_Size);
    v.Tiles_Per_Box = s(line.Tiles_Per_Box);
    v.Cutting_Percentage = s(line.Cutting_Percentage);
    if (line.Square_Feet && Number(line.Square_Feet) > 0) {
      v.mode = 'area';
      v.Square_Feet = s(line.Square_Feet);
    } else {
      v.mode = 'dimensions';
      v.Length_Ft = s(line.Length_Ft);
      v.Width_Ft = s(line.Width_Ft);
    }
  } else if (area.kind === 'wall') {
    v.Tile_Size = s(line.Tile_Size);
    v.Wall_Width_Ft = s(line.Wall_Width_Ft);
    v.Wall_Height_Ft = s(line.Wall_Height_Ft);
    v.Dark_Height_Ft = s(line.Dark_Height_Ft);
    v.Light_Height_Ft = s(line.Light_Height_Ft);
    v.HighLight_Height_Ft = s(line.HighLight_Height_Ft);
    v.Tiles_Per_Box = s(line.Tiles_Per_Box);
    v.Cutting_Percentage = s(line.Cutting_Percentage);
  } else {
    v.Step_Tile_Size = s(line.Step_Tile_Size);
    v.Riser_Tile_Size = s(line.Riser_Tile_Size);
    v.Number_of_Steps = s(line.Number_of_Steps);
    v.Number_of_Risers = s(line.Number_of_Risers);
    v.Has_Landing = !!line.Has_Landing;
    if (v.Has_Landing) {
      v.Landing_Tile_Size = s(line.Landing_Tile_Size);
      v.Landing_Length_Ft = s(line.Landing_Length_Ft);
      v.Landing_Width_Ft = s(line.Landing_Width_Ft);
    }
  }
  //return { id: newEntryId(), areaKey: area.key, seqNo, values: v };
  return {id: newEntryId(), areaKey: area.key, seqNo, customName: s(line.CustomName ?? line.customName), values: v };
}
