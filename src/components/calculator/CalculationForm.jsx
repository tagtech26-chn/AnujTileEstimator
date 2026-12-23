import { useState } from 'react';
// import { Ruler, Layers, Scissors, MoveVertical, Plus, X, LayoutGrid } from 'lucide-react';
import { Ruler, Layers, Scissors, MoveVertical, Plus, X, LayoutGrid, Pencil } from 'lucide-react';
import { AreaIcon } from '../Icons';
import Field from '../Field';
import { calculateStandard, calculateWall, calculateSteps, calculateFourWalls } from '../../utils/calculations';
import { blockMinusE } from '../../utils/format';

/* ------------------------------ small inputs ------------------------------ */

function NumField({ label, icon: Icon, name, value, onChange, placeholder, invalid, step = '0.1', min, max, className = '', integer }) {
  return (
    <Field label={label} className={className}>
      <div className={`adorn ${invalid ? 'is-invalid' : ''}`}>
        {Icon && <span className="adorn-icon"><Icon size={18} strokeWidth={1.6} /></span>}
        <input
          className="input" type="number" name={name} value={value} placeholder={placeholder}
          step={integer ? '1' : step} min={min} max={max} inputMode={integer ? 'numeric' : 'decimal'}
          onKeyDown={blockMinusE}
          onChange={(e) => onChange(name, e.target.value)}
          aria-invalid={invalid || undefined}
        />
      </div>
    </Field>
  );
}

function TileSelect({ label, name, value, options, onChange, invalid, tile, placeholder }) {
  const loading = !tile || tile.status === 'loading';
  const failed = tile?.status === 'error';
  return (
    <div className="tile-box">
      <label htmlFor={`${name}-${label}`}>{label}</label>
      <div className={`adorn ${invalid ? 'is-invalid' : ''}`}>
        <span className="adorn-icon"><LayoutGrid size={18} strokeWidth={1.6} /></span>
        <select
          id={`${name}-${label}`} name={name} className="select"
          value={value} disabled={loading || failed} onChange={(e) => onChange(name, e.target.value)} aria-invalid={invalid || undefined}
        >
          <option value="">{loading ? 'Loading tile sizes…' : failed ? 'Unavailable' : placeholder}</option>
          {(options || []).map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {failed && <div className="field-error" style={{ margin: '4px 4px 0' }}>{tile.message}</div>}
    </div>
  );
}

const AreaChip = ({ label = 'Total Area', value }) => (
  <div className="area-chip">
    <span className="chip-swatch" />
    <div><small>{label}</small><b>{value} sq ft</b></div>
  </div>
);

/* --------------------------------- forms --------------------------------- */

function StandardFields({ v, set, errors, tile }) {
  const r = calculateStandard(v, tile?.dims || {});
  return (
    <div className="calc-form">
      <div className="tile-row">
        <TileSelect label="Tile Size" name="Tile_Size" value={v.Tile_Size} options={tile?.sizes} onChange={set} invalid={errors.Tile_Size} tile={tile} placeholder="Select Tile Size" />
        <AreaChip value={r.baseArea.toFixed(2)} />
      </div>

      {v.mode === 'dimensions' ? (
        <>
          <NumField label="Length (ft)" icon={Ruler} name="Length_Ft" value={v.Length_Ft} onChange={set} placeholder="e.g. 30" invalid={errors.Length_Ft} />
          <NumField label="Width (ft)" icon={Ruler} name="Width_Ft" value={v.Width_Ft} onChange={set} placeholder="e.g. 20" invalid={errors.Width_Ft} />
        </>
      ) : (
        <NumField label="Square Feet" icon={Ruler} name="Square_Feet" value={v.Square_Feet} onChange={set} placeholder="e.g. 150" invalid={errors.Square_Feet} className="full" />
      )}
      <NumField label="Tiles Per Box" icon={Layers} name="Tiles_Per_Box" value={v.Tiles_Per_Box} onChange={set} placeholder="e.g. 5" invalid={errors.Tiles_Per_Box} min="1" integer />
      <NumField label="Cutting (%)" icon={Scissors} name="Cutting_Percentage" value={v.Cutting_Percentage} onChange={set} placeholder="e.g. 10" min="0" max="50" />
    </div>
  );
}

function FourWallPreview({ tile }) {
  const [values, setValues] = useState({length:'',width:'',height:'',openings:'0',waste:'10',perBox:'4',tileSize:''});
  const set = (key, value) => setValues(old => ({...old,[key]:value}));
  const result = calculateFourWalls(values, tile?.dims || {});
  return <div className="heights-box" style={{marginTop:16}}>
    <h4>Four-wall room estimator (preview only)</h4>
    <p style={{fontSize:12}}>Measures all four walls. Enter total door/window openings in sq ft. This preview is not saved in the existing database.</p>
    <div className="heights-row">
      {[["length","Room length (ft)"],["width","Room width (ft)"],["height","Tiled height (ft)"],["openings","Openings (sq ft)"],["waste","Wastage (%)"],["perBox","Tiles per box"]].map(([key,label]) =>
        <NumField key={key} label={label} name={key} value={values[key]} onChange={set} min="0" />)}
    </div>
    <TileSelect label="Four-wall tile size" name="tileSize" value={values.tileSize} options={tile?.sizes} onChange={set} tile={tile} placeholder="Select tile size" />
    {result ? <div role="status" style={{padding:12}}>
      Gross: {result.grossArea.toFixed(2)} sq ft | Net: {result.netArea.toFixed(2)} sq ft |
      With wastage: {result.requiredArea.toFixed(2)} sq ft | Tiles: {result.tiles} |
      <strong> Boxes: {result.boxes}</strong> | Supplied: {result.suppliedArea.toFixed(2)} sq ft
    </div> : <p role="status">Enter valid room dimensions, tile size and packing to calculate.</p>}
  </div>;
}

function WallFields({ v, set, errors, tile }) {
  const r = calculateWall(v, tile?.dims || {});
  return (
    <div className="calc-form">
      <div className="tile-row">
        <TileSelect label="Tile Size" name="Tile_Size" value={v.Tile_Size} options={tile?.sizes} onChange={set} invalid={errors.Tile_Size} tile={tile} placeholder="Select Tile Size" />
        <AreaChip value={r.totalArea.toFixed(2)} />
      </div>
      <NumField label="Width (ft)" icon={Ruler} name="Wall_Width_Ft" value={v.Wall_Width_Ft} onChange={set} placeholder="e.g. 21" invalid={errors.Wall_Width_Ft} />
      <NumField label="Total Height (ft)" icon={MoveVertical} name="Wall_Height_Ft" value={v.Wall_Height_Ft} onChange={set} placeholder="e.g. 7" invalid={errors.Wall_Height_Ft} />

      <div className="heights-box">
        <h4>Tile Heights Distribution</h4>
        <div className="heights-row">
          {[
            ['Dark_Height_Ft', 'Dark Tiles Height (ft)', 'dark', 'e.g. 3'],
            ['Light_Height_Ft', 'Light Tiles Height (ft)', 'light', 'e.g. 2'],
            ['HighLight_Height_Ft', 'Highlight Tiles Height (ft)', 'high', 'e.g. 2'],
          ].map(([name, label, dot, ph]) => (
            <div className="height-item" key={name}>
              <span className={`dot ${dot}`} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <label htmlFor={name}>{label}</label>
                <input
                  id={name} className="input" type="number" step="0.1" name={name} value={v[name]} placeholder={ph}
                  inputMode="decimal" onKeyDown={blockMinusE} onChange={(e) => set(name, e.target.value)}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <FourWallPreview tile={tile} />
      <NumField label="Tiles Per Box" icon={Layers} name="Tiles_Per_Box" value={v.Tiles_Per_Box} onChange={set} placeholder="e.g. 10" invalid={errors.Tiles_Per_Box} min="1" integer />
      <NumField label="Cutting (%)" icon={Scissors} name="Cutting_Percentage" value={v.Cutting_Percentage} onChange={set} placeholder="e.g. 10" min="0" max="50" />
    </div>
  );
}

function StepsFields({ v, set, errors, tile }) {
  const r = calculateSteps(v);
  return (
    <div className="calc-form">
      <TileSelect label="Selected Step Tile Size" name="Step_Tile_Size" value={v.Step_Tile_Size} options={tile?.stepSizes} onChange={set} invalid={errors.Step_Tile_Size} tile={tile} placeholder="Select Step Size" />
      <NumField label="Number of Step Tiles" name="Number_of_Steps" value={v.Number_of_Steps} onChange={set} placeholder="e.g. 15" invalid={errors.Number_of_Steps} min="1" integer />
      <TileSelect label="Selected Riser Tile Size" name="Riser_Tile_Size" value={v.Riser_Tile_Size} options={tile?.riserSizes} onChange={set} invalid={errors.Riser_Tile_Size} tile={tile} placeholder="Select Riser Size" />
      <NumField label="Number of Riser Tiles" name="Number_of_Risers" value={v.Number_of_Risers} onChange={set} placeholder="e.g. 15" invalid={errors.Number_of_Risers} min="1" integer />

      <div className="field full">
        <label>Do you want to add a landing?</label>
        <div className="check-row">
          <input id="has-landing" type="checkbox" checked={!!v.Has_Landing} onChange={(e) => set('Has_Landing', e.target.checked)} />
          <label htmlFor="has-landing" style={{ fontWeight: 400 }}>Yes, include a landing</label>
        </div>
      </div>

      {v.Has_Landing && (
        <div className="sub-panel">
          <h4>Landing Details</h4>
          <TileSelect label="Landing Tile Size" name="Landing_Tile_Size" value={v.Landing_Tile_Size} options={tile?.landingSizes} onChange={set} tile={tile} placeholder="Select Landing Tile Size" />
          <NumField label="Landing Length (ft)" icon={Ruler} name="Landing_Length_Ft" value={v.Landing_Length_Ft} onChange={set} placeholder="e.g. 4" />
          <NumField label="Landing Width (ft)" icon={Ruler} name="Landing_Width_Ft" value={v.Landing_Width_Ft} onChange={set} placeholder="e.g. 2" />
          <AreaChip label="Total Landing Area" value={r.landingArea.toFixed(2)} />
        </div>
      )}
    </div>
  );
}

/* --------------------------------- panel --------------------------------- */

const HINTS = { standard: 'Enter the dimensions and tile details', wall: 'Enter the wall dimensions and tile details', steps: 'Enter the step, riser and landing details' };

// export default function CalculationForm({ entry, area, tile, index, errors = {}, focused, onFocus, onChange, onRemove, onAddAnother }) {
//   const v = entry.values;
//   const set = (name, value) => onChange(entry.id, { ...v, [name]: value });
//   const title = `${area.title} Calculation${entry.seqNo > 1 ? ` ${entry.seqNo}` : ''}`;

export default function CalculationForm({entry,area,tile,index,errors = {},focused,onFocus,onChange,onRemove,onAddAnother,onAddTile,displayName,onRename,showRoomControls = true,grouped = false,}) {  
  const v = entry.values;
  const set = (name, value) => onChange(entry.id, { ...v, [name]: value });
  const defaultName = `${area.title}${entry.seqNo > 1 ? ` ${entry.seqNo}` : ''}`;
  const title = `${displayName || defaultName} Calculation`;

  return (
    <section
      className={`card calc-panel ${focused ? 'focused' : ''}`} id={`panel-${entry.id}`}
      onFocusCapture={onFocus} onMouseDown={onFocus}
    >
    {showRoomControls && (
      <div className="calc-panel-head">
        <div className="calc-title">
          <span className="num-badge">{index}</span>
          <span className="circle-icon"><AreaIcon areaKey={area.key} size={20} /></span>
          {/* <div><h3>{title}</h3><p className="calc-hint">{HINTS[area.kind]}</p></div> */}

          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{display: 'flex',alignItems: 'center',gap: '8px',flexWrap: 'wrap'}}
            >
              <h3>{title}</h3>
              <button type="button" title="Rename Calculation" aria-label={`Rename ${title}`}
                onClick={() => {const input = document.getElementById(`rename-${entry.id}`);input?.focus();input?.select();}}
                style={{border: 'none',background: 'transparent',cursor: 'pointer',padding: '4px',display: 'flex',alignItems: 'center'}}
              > <Pencil size={15} />
              </button>
            </div>
            <input
              id={`rename-${entry.id}`} type="text" className="input" value={entry.customName ?? ''} placeholder={`Rename ${defaultName} (optional)`}
              maxLength={100} onChange={(e) => onRename?.(e.target.value)}
              style={{marginTop: '8px',marginBottom: '5px',maxWidth: '300px',height: '36px',fontSize: '13px'}}
            />
            <p className="calc-hint">{HINTS[area.kind]}</p>
          </div>
        </div>
        <div className="head-tools">
          {area.kind === 'standard' && (
            <div className="toggle" role="group" aria-label="Input mode">
              <button type="button" className={v.mode === 'dimensions' ? 'active' : ''} onClick={() => onChange(entry.id, { ...v, mode: 'dimensions' })}>Length × Width</button>
              <button type="button" className={v.mode === 'area' ? 'active' : ''} onClick={() => onChange(entry.id, { ...v, mode: 'area' })}>Square Feet</button>
            </div>
          )}
          {/* <button type="button" className="btn btn-sm" onClick={() => onAddAnother(area)} title={`Add another ${area.title}`}><Plus size={14} /> Add {area.title}</button>
          <button type="button" className="icon-btn" onClick={() => onRemove(entry.id)} aria-label={`Remove ${title}`} title="Remove"><X size={16} /></button> */}

          <button type="button" className="btn btn-sm" onClick={() => onAddAnother(area)} title={`Add another ${area.title}`}>
            <Plus size={14} /> Add {area.title}
          </button>

          {area.kind === 'standard' && (
            <button type="button" className="btn btn-sm" onClick={() => onAddTile?.(entry)} title={`Add another tile to ${displayName || defaultName}`}>
              <Plus size={14} /> Add Tile
            </button>
          )}

          <button type="button" className="icon-btn" onClick={() => onRemove(entry.id)} aria-label={`Remove ${title}`} title="Remove"> <X size={16} /> </button>
        </div>
      </div>
      )}

      {!showRoomControls && area.kind === 'standard' && (
        <div className="head-tools" style={{ marginBottom: 16 }}>
          <div className="toggle" role="group" aria-label="Tile input mode">
            <button type="button" className={v.mode === 'dimensions' ? 'active' : ''}onClick={() => onChange(entry.id, { ...v, mode: 'dimensions' })}>Length × Width</button>
            <button type="button" className={v.mode === 'area' ? 'active' : ''}onClick={() => onChange(entry.id, { ...v, mode: 'area' })}>Square Feet</button>
          </div>
          <button type="button" className="icon-btn" onClick={() => onRemove(entry.id)} aria-label="Remove this tile" title="Remove Tile"><X size={16} /></button>
        </div>
      )}

      {area.kind === 'standard' && <StandardFields v={v} set={set} errors={errors} tile={tile} />}
      {area.kind === 'wall' && <WallFields v={v} set={set} errors={errors} tile={tile} />}
      {area.kind === 'steps' && <StepsFields v={v} set={set} errors={errors} tile={tile} />}
    </section>
  );
}
