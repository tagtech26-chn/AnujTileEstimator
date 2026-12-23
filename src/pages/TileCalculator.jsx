import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
//import { ArrowLeft, RotateCcw, Save, Info, Plus, UserRound, CalendarDays, User } from 'lucide-react';
import {ArrowLeft,RotateCcw,Save,Info,Plus,UserRound,CalendarDays,User,ChartNoAxesColumn,} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Field from '../components/Field';
import { LoadingState, ErrorState } from '../components/StateViews';
import CustomerSearch from '../components/calculator/CustomerSearch';
import CalculationTypeSelector from '../components/calculator/CalculationTypeSelector';
import CalculationForm from '../components/calculator/CalculationForm';
import CalculationResults from '../components/calculator/CalculationResults';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTileData } from '../hooks/useTileData';
import { tileApi } from '../services/api';
import { AREAS, AREA_BY_KEY } from '../utils/areas';
import { blankValues, lineToEntry, newEntry } from '../utils/entries';
import { buildLinePayload, calculateSteps, calculateStandard, calculateWall, validateEntry } from '../utils/calculations';
import { toDateInput } from '../utils/format';

const areaIndex = (key) => AREAS.findIndex((a) => a.key === key);

function summaryOf(area, values, dims) {
  if (area.kind === 'standard') return `${calculateStandard(values, dims).boxes} boxes`;
  if (area.kind === 'wall') return `${calculateWall(values, dims).totalBoxes} boxes`;
  const r = calculateSteps(values);
  return `${r.stepTiles} step / ${r.riserTiles} riser tiles`;
}

export default function TileCalculator() {
  const { docNum } = useParams();
  const isEdit = !!docNum;
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { data: tileData, ensure } = useTileData();

  const [customer, setCustomer] = useState(null);
  const [entries, setEntries] = useState([]);
  const [focusId, setFocusId] = useState(null);
  const [errors, setErrors] = useState({});
  const [reqDate, setReqDate] = useState(toDateInput());
  const [reqBy, setReqBy] = useState(user.userName);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [formError, setFormError] = useState('');
  const [warning, setWarning] = useState('');

  /* ---------------------------- initial state ---------------------------- */
  const initNew = useCallback(() => {
    const first = newEntry(AREA_BY_KEY.room);
    ensure(AREA_BY_KEY.room);
    setEntries([first]);
    setFocusId(first.id);
    setErrors({});
    setFormError('');
    setReqDate(toDateInput());
    setReqBy(user.userName);
  }, [ensure, user.userName]);

  const loadExisting = useCallback(async () => {
    setLoading(true); setLoadError('');
    try {
      const { header, lines } = await tileApi.get(docNum);
      // const counters = {};
      // const list = [];
      // for (const line of lines) {
      //   const key = String(line.Calculation_For || '').toUpperCase();
      //   counters[key] = (counters[key] || 0) + 1;
      //   const e = lineToEntry(line, counters[key]);
      //   if (e) { list.push(e); ensure(AREA_BY_KEY[e.areaKey]); }
      // }

      const reservedRoomNos = {};
      for (const line of lines) {const key = String(line.Calculation_For || '').toUpperCase();
        const roomNo = Number(line.RoomNo ?? line.roomNo);
        if (Number.isInteger(roomNo) && roomNo > 0) {reservedRoomNos[key] = Math.max(reservedRoomNos[key] || 0,roomNo);}
      }

     const counters = { ...reservedRoomNos };
      const list = [];

      for (const line of lines) {
        const key = String(line.Calculation_For || '').toUpperCase();
        const savedRoomNo = Number(line.RoomNo ?? line.roomNo);
        const validRoomNo = Number.isInteger(savedRoomNo) && savedRoomNo > 0;

        if (!validRoomNo) {counters[key] = (counters[key] || 0) + 1;
        } else {counters[key] = Math.max(counters[key] || 0, savedRoomNo);}

        const roomNo = validRoomNo ? savedRoomNo : counters[key];
        const e = lineToEntry(line, roomNo);

        if (e) {e.roomNo = roomNo;e.seqNo = roomNo;list.push(e);ensure(AREA_BY_KEY[e.areaKey]);}
      }

      //list.sort((a, b) => areaIndex(a.areaKey) - areaIndex(b.areaKey) ||a.roomNo - b.roomNo ||a.tileNo - b.tileNo);
      list.sort((a, b) =>areaIndex(a.areaKey) - areaIndex(b.areaKey) ||(a.roomNo ?? a.seqNo ?? 1) - (b.roomNo ?? b.seqNo ?? 1) ||(a.tileNo ?? 1) - (b.tileNo ?? 1));

      setCustomer({ Cus_Id: header.Cus_Id, Cus_Name: header.CustomerName, MobileNumber1: header.MobileNumber });
      setReqDate(toDateInput(header.TC_Req_Date));
      setReqBy(header.TC_Req_By || '');
      setEntries(list);
      setFocusId(list[0]?.id || null);
      setErrors({}); setFormError('');
    }
     catch (e) {
      setLoadError(e.status === 404 ? 'This calculation was not found, or you do not have access to it.' : e.message);
    } finally {
      setLoading(false);
    }
  }, [docNum, ensure]);

  useEffect(() => { if (isEdit) loadExisting(); else initNew(); }, [isEdit, loadExisting, initNew]);

  /* Saved tile sizes that are no longer active in TC_TileSizes must be re-selected */
  useEffect(() => {
    const notes = [];
    let any = false;
    const next = entries.map((e) => {
      const area = AREA_BY_KEY[e.areaKey];
      const t = tileData[area.key];
      if (!t || t.status !== 'ready') return e;
      const v = { ...e.values };
      let changed = false;
      const check = (field, list) => {
        if (v[field] && !(list || []).includes(v[field])) { notes.push(`${area.title} (${v[field]})`); v[field] = ''; changed = true; }
      };
      if (area.kind === 'steps') {
        check('Step_Tile_Size', t.stepSizes); check('Riser_Tile_Size', t.riserSizes);
        if (v.Has_Landing) check('Landing_Tile_Size', t.landingSizes);
      } else check('Tile_Size', t.sizes);
      if (changed) { any = true; return { ...e, values: v }; }
      return e;
    });
    if (any) {
      setEntries(next);
      setWarning(`These saved tile sizes are no longer active and were cleared — please choose a new size: ${notes.join(', ')}.`);
    }
  }, [tileData, entries]);

  /* ------------------------------ handlers ------------------------------- */
  const scrollTo = (id) => setTimeout(() => document.getElementById(`panel-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);

  const addEntry = useCallback((area) => {
    // const seqNo = Math.max(0, ...entries.filter((e) => e.areaKey === area.key).map((e) => e.seqNo)) + 1;

    const seqNo = Math.max(0,...entries.filter((e) => e.areaKey === area.key).map((e) => e.roomNo ?? e.seqNo)) + 1;
    const e = newEntry(area, seqNo);
    ensure(area);
    setEntries((list) => [...list, e]);
    setFocusId(e.id);
    scrollTo(e.id);
  }, [entries, ensure]);

  
const addTile = (entry) => {
  const roomTiles = entries.filter((e) => e.areaKey === entry.areaKey && e.roomNo === entry.roomNo);
  const nextTileNo = Math.max(0, ...roomTiles.map((e) => e.tileNo || 1)) + 1;
  const area = AREA_BY_KEY[entry.areaKey];
  const newTile = newEntry(area, entry.seqNo, entry.roomNo, nextTileNo);

  newTile.customName = roomTiles[0]?.customName || '';

  setEntries((list) => {
    const lastIndex = list.findLastIndex(
      (e) => e.areaKey === entry.areaKey && e.roomNo === entry.roomNo);
    const next = [...list];
    next.splice(lastIndex + 1, 0, newTile);
    return next;
  });

  setFocusId(newTile.id);
  scrollTo(newTile.id);
};


  const selectArea = (area) => {
    const existing = entries.find((e) => e.areaKey === area.key);
    if (existing) { setFocusId(existing.id); scrollTo(existing.id); } else addEntry(area);
  };

  const updateEntry = (id, values) => {
    setEntries((list) => list.map((e) => (e.id === id ? { ...e, values } : e)));
    setErrors((er) => (er[id] ? { ...er, [id]: {} } : er));
  };

//   const renameEntry = (id, name) => {
//   setEntries((list) =>
//     list.map((e) => e.id === id ? { ...e, customName: name } : e));
// };


const renameEntry = (id, name) => {
  setEntries((list) => {
    const target = list.find((e) => e.id === id);
    if (!target) return list;

    return list.map((e) => e.areaKey === target.areaKey && e.roomNo === target.roomNo ? { ...e, customName: name } : e);
  });
};

  const removeEntry = (id) => {
    setEntries((list) => {
      const next = list.filter((e) => e.id !== id);
      if (focusId === id) setFocusId(next[0]?.id || null);
      return next;
    });
  };

  const clearEntry = (id) => {
    const e = entries.find((x) => x.id === id);
    if (!e) return;
    const area = AREA_BY_KEY[e.areaKey];
    const blank = blankValues(area.kind);
    updateEntry(e.id, area.kind === 'standard' ? { ...blank, mode: e.values.mode } : blank);
  };

  const clearAll = () => {
    setEntries((list) => list.map((e) => {
      const area = AREA_BY_KEY[e.areaKey];
      const blank = blankValues(area.kind);
      return { ...e, values: area.kind === 'standard' ? { ...blank, mode: e.values.mode } : blank };
    }));
  };

  const resetAll = () => { setWarning(''); if (isEdit) loadExisting(); else initNew(); };

  async function save() {
    setFormError('');
    if (!customer?.Cus_Id) { setFormError('Please search and select a customer before saving.'); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (entries.length === 0) { setFormError('Please add and calculate at least one area before saving.'); return; }

    const errMap = {};
    let firstBad = null;
    for (const e of entries) {
      const area = AREA_BY_KEY[e.areaKey];
      const er = validateEntry(area.kind, e.values);
      if (Object.keys(er).length) { errMap[e.id] = er; if (!firstBad) firstBad = e.id; }
    }
    setErrors(errMap);
    if (firstBad) {
      setFormError('Please fill in all required fields (highlighted in red).');
      setFocusId(firstBad); scrollTo(firstBad);
      return;
    }

    //const ordered = [...entries].sort((a, b) => areaIndex(a.areaKey) - areaIndex(b.areaKey) || a.seqNo - b.seqNo);
    const ordered = [...entries].sort((a, b) =>areaIndex(a.areaKey) - areaIndex(b.areaKey) ||a.roomNo - b.roomNo ||a.tileNo - b.tileNo);
    const tileCounters = {};

    const numberedEntries = ordered.map((e) => {
      const roomNo = e.roomNo ?? e.seqNo ?? 1;
      const roomKey = `${e.areaKey}:${roomNo}`;
      tileCounters[roomKey] = (tileCounters[roomKey] || 0) + 1;
      return {...e,roomNo,tileNo: tileCounters[roomKey],};
    });

    const payload = {
      Header: {
        Cus_Id: Number(customer.Cus_Id),
        Doc_Num: isEdit ? docNum : null,              
        TC_Req_Date: reqDate ? `${reqDate}T00:00:00` : null,
        TC_Req_By: reqBy.trim() || null,
      },
      // Lines: ordered.map((e) => {
      //   const area = AREA_BY_KEY[e.areaKey];
      //   return buildLinePayload(area, e.values, tileData[area.key]?.dims || {});
      // }),

      Lines: numberedEntries.map((e) => {const area = AREA_BY_KEY[e.areaKey];
        return {...buildLinePayload(area,e.values,tileData[area.key]?.dims || {}),RoomNo: e.roomNo,TileNo: e.tileNo,CustomName: e.customName?.trim() || null,};
      }),
    };

    setSaving(true);
    try {
      const res = isEdit ? await tileApi.update(docNum, payload) : await tileApi.save(payload);
      toast.success(isEdit ? `Calculation ${docNum} updated.` : `Calculation ${res?.docNum || ''} saved.`);
      navigate('/tile-calculation');
    } catch (e) {
      setFormError(e.message);
      setSaving(false);
    }
  }

  /* -------------------------------- render ------------------------------- */
  const focused = entries.find((e) => e.id === focusId) || null;
  const focusedArea = focused ? AREA_BY_KEY[focused.areaKey] : null;
  //const counts = useMemo(() => entries.reduce((m, e) => ({ ...m, [e.areaKey]: (m[e.areaKey] || 0) + 1 }), {}), [entries]);
  
const counts = useMemo(() => {const groups = new Set(entries.map((e) => `${e.areaKey}:${e.roomNo}`));
  const result = {};
  for (const key of groups) {const areaKey = key.split(':')[0];result[areaKey] = (result[areaKey] || 0) + 1;}
  return result;}, [entries]);

  const backBtn = <Link to="/tile-calculation" className="btn btn-lg"><ArrowLeft size={18} /> Back</Link>;

  // if (loading) return <><PageHeader title="Edit Calculation" actions={backBtn} /><LoadingState label="Loading calculation…" /></>;
  // if (loadError) return <><PageHeader title="Edit Calculation" actions={backBtn} /><div className="card"><ErrorState message={loadError} onRetry={loadExisting} /></div></>;

  return (
    <>
      <PageHeader
        eyebrow="Plan / Measure / Calculate"
        title={isEdit ? 'Edit Calculation' : 'Tiles Calculator'}
        subtitle={isEdit ? `Editing document ${docNum}. Changes update this document — no new one is created.` : 'Get accurate tile requirements for your space. Plan smarter. Build better.'}
        tagline={<>Spaces<br />that<br />inspire</>}
        // actions={backBtn}
      />

      <div className="card customer-card">
        <div className="card-head">
          <div className="cust-head-title">
            <span className="circle-icon"><UserRound size={20} /></span>
            <h2 className="card-title">Customer</h2>
            {isEdit && <span className="badge badge-dark">{docNum}</span>}
          </div>
          {!isEdit && <Link to="/customers" className="btn btn-tan"><Plus size={16} /> Add Customer</Link>}
        </div>
        <CustomerSearch customer={customer} locked={isEdit} onSelect={setCustomer} onClear={() => setCustomer(null)} />
        <div className="doc-fields">
          <Field label="Request Date" htmlFor="req-date">
            <div className="adorn">
              <span className="adorn-icon"><CalendarDays size={18} strokeWidth={1.6} /></span>
              <input id="req-date" className="input" type="date" value={reqDate} onChange={(e) => setReqDate(e.target.value)} />
            </div>
          </Field>
          <Field label="Requested By" htmlFor="req-by">
            <div className="adorn">
              <span className="adorn-icon"><User size={18} strokeWidth={1.6} /></span>
              <input id="req-by" className="input" maxLength={50} value={reqBy} onChange={(e) => setReqBy(e.target.value)} />
            </div>
          </Field>
        </div>
      </div>

      <CalculationTypeSelector counts={counts} activeKey={focusedArea?.key} onSelect={selectArea} />

      {formError && <div className="alert alert-error" role="alert" style={{ marginBottom: 18 }}>{formError}</div>}
      {warning && <div className="alert alert-warn" role="status" style={{ marginBottom: 18 }}>{warning}</div>}

      {entries.length === 0 && (
        <div className="card"><div className="state"><h3>No calculation added</h3><p>Choose a calculation type above to add one.</p></div></div>
      )}

      {/* <div className="calc-rows">
        {entries.map((e, idx) => {
          const area = AREA_BY_KEY[e.areaKey];
          return (
            <div className="calc-row" key={e.id}>

              <CalculationForm
                entry={e} area={area} index={idx + 1} tile={tileData[area.key]} errors={errors[e.id] || {}}
                focused={e.id === focusId} onFocus={() => setFocusId(e.id)} onChange={updateEntry}
                onRemove={removeEntry} onAddAnother={addEntry}
                displayName={e.customName?.trim() || `${area.title}${e.seqNo > 1 ? ` ${e.seqNo}` : ''}`}
                onRename={(name) => renameEntry(e.id, name)}
              />    
              
              <CalculationResults
                entry={e} area={area} dims={tileData[area.key]?.dims || {}} focused={e.id === focusId}
                onFocus={() => setFocusId(e.id)} onClear={() => clearEntry(e.id)} onClearAll={idx === 0 ? clearAll : undefined}
                displayName={e.customName?.trim() || `${area.title}${e.seqNo > 1 ? ` ${e.seqNo}` : ''}`}
              />
            </div>
          );
        })} */}

        
        <div className="calc-rows">
          {entries.filter((e, index, list) =>list.findIndex((x) =>x.areaKey === e.areaKey &&(x.roomNo ?? x.seqNo) === (e.roomNo ?? e.seqNo)) === index).map((room, roomIndex) => {
              const area = AREA_BY_KEY[room.areaKey];
              const roomTiles = entries.filter((e) =>e.areaKey === room.areaKey &&(e.roomNo ?? e.seqNo) === (room.roomNo ?? room.seqNo)).sort((a, b) => (a.tileNo ?? 1) - (b.tileNo ?? 1));
              const roomName =room.customName?.trim() || `${area.title}${room.seqNo > 1 ? ` ${room.seqNo}` : ''}`;

              return (
                <div className="room-layout-group" key={`${room.areaKey}-${room.roomNo ?? room.seqNo}`}>
                  {roomTiles.map((e, tileIndex) => (
                    <div className="calc-row tile-aligned-row"key={e.id}>
                      <div className="room-tiles-column">
                        <div className="card room-group-card">
                          <div className="room-tile-form">
                            {roomTiles.length > 1 && (<h4 className="tile-section-label">Tile {tileIndex + 1}</h4>)}

                            <CalculationForm
                              entry={e} area={area} index={roomIndex + 1} tile={tileData[area.key]} errors={errors[e.id] || {}}
                              focused={e.id === focusId} onFocus={() => setFocusId(e.id)} onChange={updateEntry} onRemove={removeEntry}
                              onAddAnother={addEntry} onAddTile={addTile} displayName={roomName}onRename={(name) =>renameEntry(e.id, name)}
                              showRoomControls={tileIndex === 0}grouped={true}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="room-results-column">
                        <div className="card results-outer room-results-group">
                          {roomIndex === 0 && tileIndex === 0 && (
                            <div className="results-heading">
                              <span className="rh-title">
                                <ChartNoAxesColumn size={22} strokeWidth={2}/>Calculation Results</span>

                              <button type="button" className="clear-all" onClick={clearAll}><RotateCcw size={15} />Clear All</button>
                            </div>
                          )}

                          <div className="room-tile-result">
                            <CalculationResults
                              entry={e} area={area} dims={tileData[area.key]?.dims || {}} focused={e.id === focusId}
                              onFocus={() => setFocusId(e.id)} onClear={() => clearEntry(e.id)} displayName={`${roomName} - Tile ${tileIndex + 1}`} grouped={true}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}

        {entries.length > 0 && (
          <div className="calc-row tail">
            <span className="tail-spacer" aria-hidden="true" />
            <div className="tail-side">
              <div className="disclaimer">
                <span className="di"><Info size={18} /></span>
                <span>This may vary based on your actual need.<br />This is only an approximate calculation!</span>
              </div>

              <div className="card lines-card">
                <div className="card-head" style={{ borderBottom: 0, paddingBottom: 10 }}>
                  <h2 className="card-title" style={{ fontSize: 19 }}>Calculation lines ({entries.length})</h2>
                </div>
                {/* {entries.map((e) => {
                  const area = AREA_BY_KEY[e.areaKey];
                  return (
                    <button key={e.id} type="button" className={`line-item ${e.id === focusId ? 'focused' : ''}`} onClick={() => { setFocusId(e.id); scrollTo(e.id); }}>
                      <span><b> {e.customName?.trim() ||`${area.title}${e.seqNo > 1 ? ` ${e.seqNo}` : ''}`}{' - Tile '}{e.tileNo ?? 1}</b></span>
                      <small>{summaryOf(area, e.values, tileData[area.key]?.dims || {})}</small>
                    </button>
                  );
                })} */}

                {entries.filter((e, index, list) =>list.findIndex((x) =>x.areaKey === e.areaKey &&(x.roomNo ?? x.seqNo) === (e.roomNo ?? e.seqNo)) === index).map((room) => {
                    const area = AREA_BY_KEY[room.areaKey];
                    const roomTiles = entries.filter((e) =>e.areaKey === room.areaKey &&(e.roomNo ?? e.seqNo) === (room.roomNo ?? room.seqNo)).sort((a, b) => (a.tileNo ?? 1) - (b.tileNo ?? 1));
                    const roomName = room.customName?.trim() ||`${area.title}${room.seqNo > 1 ? ` ${room.seqNo}` : ''}`;
                    return (
                      <div key={`${room.areaKey}-${room.roomNo ?? room.seqNo}`}className="calculation-line-group">
                        <div className="calculation-line-room"><strong>{roomName}</strong></div>

                        {roomTiles.map((e, tileIndex) => (
                          <button key={e.id} type="button" className={`line-item ${e.id === focusId ? 'focused' : ''}`}
                            onClick={() => {setFocusId(e.id); scrollTo(e.id);}}>
                            <span><b>Tile {tileIndex + 1}</b></span>
                            <small>{summaryOf(area,e.values,tileData[area.key]?.dims || {})}</small>
                          </button>
                        ))}
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="action-bar">
        <button type="button" className="btn btn-lg" onClick={resetAll} disabled={saving}><RotateCcw size={18} /> Reset</button>
        <button type="button" className="btn btn-brown btn-lg" onClick={save} disabled={saving}>
          <Save size={18} /> {saving ? 'Saving…' : isEdit ? 'Update Calculation' : 'Save Calculation'}
        </button>
      </div>
    </>
  );
}
