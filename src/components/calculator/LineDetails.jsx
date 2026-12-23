import { AreaIcon } from '../Icons';
import { AREA_BY_CALC_FOR } from '../../utils/areas';

const n = (v, d = 2) => (v === null || v === undefined || v === '' ? '-' : Number(v).toFixed(d));
const i = (v) => (v === null || v === undefined || v === '' ? '-' : v);
const trimNum = (v) => (v === null || v === undefined ? '-' : String(Number(v)));

/** Read-only display of one saved Tile_Calculation_LN row. */
export default function LineDetails({ line }) {
  const area = AREA_BY_CALC_FOR[String(line.Calculation_For || '').toUpperCase()];
  const kind = area?.kind || 'standard';
  let stats = [];

  if (kind === 'standard') {
    const sqft = line.Square_Feet && Number(line.Square_Feet) > 0;
    stats = [
      ['Tile Size', i(line.Tile_Size)],
      sqft ? ['Square Feet', n(line.Square_Feet)] : ['Length × Width', `${trimNum(line.Length_Ft)} × ${trimNum(line.Width_Ft)} ft`],
      ['Tiles Per Box', i(line.Tiles_Per_Box)],
      ['Cutting', line.Cutting_Percentage === null || line.Cutting_Percentage === undefined ? '-' : `${trimNum(line.Cutting_Percentage)} %`],
      ['Base Area', `${n(line.Base_Area_Sqft)} sq ft`],
      ['Total Area (incl. cutting)', `${n(line.Total_Sqft_Cutting)} sq ft`],
      ['Required Tiles', i(line.Required_Tiles)],
      ['Required Boxes', i(line.Required_Boxes === null || line.Required_Boxes === undefined ? line.Required_Boxes : trimNum(line.Required_Boxes)), true],
    ];
  } else if (kind === 'wall') {
    stats = [
      ['Tile Size', i(line.Tile_Size)],
      ['Wall Width', `${trimNum(line.Wall_Width_Ft)} ft`],
      ['Total Height', `${trimNum(line.Wall_Height_Ft)} ft`],
      ['Dark Height', `${trimNum(line.Dark_Height_Ft)} ft`],
      ['Light Height', `${trimNum(line.Light_Height_Ft)} ft`],
      ['Highlight Height', `${trimNum(line.HighLight_Height_Ft)} ft`],
      ['Tiles Per Box', i(line.Tiles_Per_Box)],
      ['Cutting', line.Cutting_Percentage === null || line.Cutting_Percentage === undefined ? '-' : `${trimNum(line.Cutting_Percentage)} %`],
      ['Total Area (incl. cutting)', `${n(line.Total_Sqft_Cutting)} sq ft`],
      ['Dark Boxes', trimNum(line.Dark_Boxes)],
      ['Light Boxes', trimNum(line.Light_Boxes)],
      ['Highlight Boxes', trimNum(line.HighLight_Boxes)],
      ['Total Boxes', trimNum(line.Wall_Total_Boxes), true],
    ];
  } else {
    stats = [
      ['Step Tile Size', i(line.Step_Tile_Size)],
      ['Riser Tile Size', i(line.Riser_Tile_Size)],
      ['Number of Steps', i(line.Number_of_Steps)],
      ['Number of Risers', i(line.Number_of_Risers)],
      ['Total Step Tiles', i(line.Total_Step_Tiles), true],
      ['Total Riser Tiles', i(line.Total_Riser_Tiles), true],
      ['Landing', line.Has_Landing ? 'Yes' : 'No'],
    ];
    if (line.Has_Landing) {
      stats.push(
        ['Landing Tile Size', i(line.Landing_Tile_Size)],
        ['Landing Size', `${trimNum(line.Landing_Length_Ft)} × ${trimNum(line.Landing_Width_Ft)} ft`],
        ['Landing Area', `${n(line.Landing_Area_Sqft)} sq ft`],
        ['Landing Tiles Total', trimNum(line.Landing_Boxes)],
      );
    }
  }

  return (
    <div className="card line-card">
      <div className="card-head">
        <div className="calc-title">
          <span className="circle-icon"><AreaIcon areaKey={area?.key || 'room'} size={20} /></span>
          {/* <h3 className="line-title">{area?.label || line.Calculation_For}</h3> */}
          <h3 className="line-title">{line.CustomName?.trim() || line.customName?.trim() || area?.label || line.Calculation_For} </h3>
        </div>
      </div>
      <div className="line-stats">
        {stats.map(([label, value, key]) => (
          <div key={label} className={`line-stat ${key ? 'key' : ''}`}><span>{label}</span><b>{value}</b></div>
        ))}
      </div>
    </div>
  );
}
