import { useState } from 'react';
import { RotateCcw, MoreHorizontal, ChartNoAxesColumn, Scan, Layers, Grid2x2, Package, LayoutGrid, Footprints } from 'lucide-react';
import { calculateStandard, calculateWall, calculateSteps } from '../../utils/calculations';
import { AreaIcon, StairsIcon } from '../Icons';

const Cell = ({ icon: Icon, label, value, wide, emph }) => (
  <div className={`result-cell ${wide ? 'wide' : ''} ${emph ? 'emph' : ''}`}>
    <span className="result-ico"><Icon size={20} strokeWidth={1.4} /></span>
    <div><small>{label}</small><b>{value}</b></div>
  </div>
);


// export default function CalculationResults({ entry, area, dims = {}, focused, onFocus, onClear, onClearAll }) {
export default function CalculationResults({entry, area,dims = {},focused,onFocus,onClear,onClearAll,displayName,grouped = false,}) {
  const [menu, setMenu] = useState(false);
  const values = entry.values;
  let cells = null;

  if (area.kind === 'standard') {
    const r = calculateStandard(values, dims);
    cells = (
      <>
        <Cell icon={Scan} label="Base Area" value={`${r.baseArea.toFixed(2)} sq ft`} />
        <Cell icon={Layers} label="Total Area (Incl. Cutting)" value={`${r.totalArea.toFixed(2)} sq ft`} />
        <Cell icon={Grid2x2} label="Required Tiles" value={r.tiles} />
        <Cell icon={Package} label="Required Boxes" value={r.boxes} emph />
        <Cell icon={LayoutGrid} label="Tile Size" value={r.tileSize || '-'} wide />
      </>
    );
  } else if (area.kind === 'wall') {
    const r = calculateWall(values, dims);
    cells = (
      <>
        <Cell icon={Scan} label="Total Area" value={`${r.totalAreaWithCutting.toFixed(2)} sq ft`} wide />
        <Cell icon={Layers} label="Dark Tiles" value={`${r.darkBoxes} boxes`} />
        <Cell icon={Layers} label="Light Tiles" value={`${r.lightBoxes} boxes`} />
        <Cell icon={Layers} label="Highlight Tiles" value={`${r.highlightBoxes} boxes`} />
        <Cell icon={Package} label="Total Boxes" value={`${r.totalBoxes} boxes`} emph />
      </>
    );
  } else {
    const r = calculateSteps(values);
    cells = (
      <>
        <Cell icon={StairsIcon} label="Number of Steps" value={r.numSteps} />
        <Cell icon={Footprints} label="Number of Risers" value={r.numRisers} />
        <Cell icon={Grid2x2} label="Total Step Tiles" value={r.stepTiles} emph />
        <Cell icon={Grid2x2} label="Total Riser Tiles" value={r.riserTiles} emph />
        {r.hasLanding && <Cell icon={Scan} label="Landing Area" value={`${r.landingArea.toFixed(2)} sq ft`} />}
        {r.hasLanding && <Cell icon={Package} label="Landing Tiles" value={r.landingTiles} />}
      </>
    );
  }

  const card = (
    <div className={`results-card ${focused ? 'focused' : ''}`} onMouseDown={onFocus} onFocusCapture={onFocus}>
      <div className="results-head">
        {/* <div className="results-title">
          <span className="circle-icon sm"><AreaIcon areaKey={area.key} size={16} /></span>
          {area.title}{entry.seqNo > 1 ? ` ${entry.seqNo}` : ''}
        </div> */}

        <div className="results-title">
          <span className="circle-icon sm">
            <AreaIcon areaKey={area.key} size={16} />
          </span>
          {displayName || `${area.title}${entry.seqNo > 1 ? ` ${entry.seqNo}` : ''}`}
        </div>
        
        {onClear && (
          <div className="more-menu" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false); }}>
            <button type="button" className="more-btn" aria-label="More options" aria-expanded={menu} onClick={() => setMenu((m) => !m)}><MoreHorizontal size={20} /></button>
            {menu && <button type="button" className="more-pop" onClick={() => { setMenu(false); onClear(); }}><RotateCcw size={14} /> Clear this result</button>}
          </div>
        )}
      </div>
      <div className="results-grid">{cells}</div>
    </div>
  );

  // The first result carries the "Calculation Results" heading; the rest line up with their own form.
  if (!onClearAll) return <div className="card results-outer plain">{card}</div>;
  return (
    <div className="card results-outer">
      <div className="results-heading">
        <span className="rh-title"><ChartNoAxesColumn size={22} strokeWidth={2} /> Calculation Results</span>
        <button type="button" className="clear-all" onClick={onClearAll}><RotateCcw size={15} /> Clear All</button>
      </div>
      {card}
    </div>
  );
}
