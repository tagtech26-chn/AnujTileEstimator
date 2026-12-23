import { AREAS } from '../../utils/areas';
import { AreaIcon } from '../Icons';

export default function CalculationTypeSelector({ counts, activeKey, onSelect }) {
  return (
    <div className="type-selector" role="tablist" aria-label="Calculation type">
      {AREAS.map((a) => (
        <button
          key={a.key} type="button" role="tab" aria-selected={activeKey === a.key}
          className={`type-card ${counts[a.key] > 0 ? 'selected' : ''} ${activeKey === a.key ? 'active' : ''}`} onClick={() => onSelect(a)}
        >
          {counts[a.key] > 1 && <span className="type-count">{counts[a.key]}</span>}
          <AreaIcon areaKey={a.key} size={30} strokeWidth={1.3} />
          <span>{a.label}</span>
        </button>
      ))}
    </div>
  );
}
