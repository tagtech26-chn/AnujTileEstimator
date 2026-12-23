import { useEffect, useRef, useState } from 'react';
import { Phone, User, Search, UserRound, X } from 'lucide-react';
import { tileApi, customersApi } from '../../services/api';

/**
 * Search customers by MOBILE NUMBER or by NAME (toggle), pick one, and show
 * their basic details. Emits the full customer record (with Cus_Id) via onSelect.
 * The backend's search-customers endpoint already matches name OR mobile in one
 * query - the toggle here just adjusts input constraints and placeholder text.
 */
export default function CustomerSearch({ customer, onSelect, onClear, locked }) {
  const [mode, setMode] = useState('mobile'); // 'mobile' | 'name'
  const [term, setTerm] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const wrapRef = useRef(null);
  const seq = useRef(0);

  const minLen = mode === 'mobile' ? 3 : 2;

  useEffect(() => {
    if (locked || customer) return undefined;
    if (term.trim().length < minLen) { setResults([]); setOpen(false); setError(''); return undefined; }
    const my = ++seq.current;
    const t = setTimeout(async () => {
      setLoading(true); setError('');
      try {
        const r = await tileApi.searchCustomers(term.trim());
        if (my !== seq.current) return;
        setResults(Array.isArray(r) ? r : []);
        setOpen(true);
      } catch (e) {
        if (my === seq.current) { setError(e.message); setOpen(true); }
      } finally {
        if (my === seq.current) setLoading(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [term, locked, customer, minLen]);

  useEffect(() => {
    const onDoc = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  function switchMode(next) {
    if (next === mode) return;
    setMode(next); setTerm(''); setResults([]); setOpen(false); setError('');
  }

  async function pick(item) {
    setOpen(false); setLoading(true); setError('');
    try {
      const full = await customersApi.get(item.id);
      onSelect(full);
      setTerm('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="customer-body">
      <div>
        <div className="cs-label-row">
          <div className="toggle toggle-sm" role="group" aria-label="Search by">
            <button type="button" className={mode === 'mobile' ? 'active' : ''} disabled={locked || !!customer} onClick={() => switchMode('mobile')}>
              Mobile Number
            </button>
            <button type="button" className={mode === 'name' ? 'active' : ''} disabled={locked || !!customer} onClick={() => switchMode('name')}>
              Customer Name
            </button>
          </div>
        </div>
        <div className="cs-wrap" ref={wrapRef}>
          <div className="cs-input-row">
          <div className="adorn">
            <span className="adorn-icon">{mode === 'mobile' ? <Phone size={18} /> : <User size={18} />}</span>
            <input
              id="cust-search" className="input" autoComplete="off"
              inputMode={mode === 'mobile' ? 'numeric' : 'text'} maxLength={mode === 'mobile' ? 10 : 60}
              placeholder={locked ? 'Customer is fixed for an existing document' : mode === 'mobile' ? 'Enter mobile number' : 'Enter customer name'}
              value={term} disabled={locked || !!customer}
              onChange={(e) => setTerm(mode === 'mobile' ? e.target.value.replace(/\D/g, '') : e.target.value)}
              onFocus={() => results.length && setOpen(true)}
            />
          </div>
          <button type="button" className="search-go" aria-label="Search customer" disabled={locked || !!customer} onClick={() => document.getElementById('cust-search')?.focus()}>
            {loading ? <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2, borderTopColor: '#fff', borderColor: 'rgba(255,255,255,.4)' }} /> : <Search size={20} />}
          </button>
          </div>
          {open && !customer && (
            <div className="cs-results" role="listbox">
              {error ? <div className="cs-empty" style={{ color: 'var(--danger)' }}>{error}</div>
                : results.length === 0 ? <div className="cs-empty">No customer found for “{term}”.</div>
                  : results.map((c) => (
                    <button key={c.id} type="button" className="cs-item" role="option" onClick={() => pick(c)}>
                      <span><b>{c.name}</b></span><span className="cell-sub">{c.mobileNumber}</span>
                    </button>
                  ))}
            </div>
          )}
        </div>
        <p className="field-hint" style={{ marginTop: 6 }}>A saved calculation will be linked to the selected customer.</p>
      </div>

      {customer ? (
        <div className="cust-info">
          <div className="cust-top">
            <div>
              <div className="eyebrow" style={{ marginBottom: 2 }}>Selected customer</div>
              <div className="name">{customer.Cus_Name || customer.name}</div>
            </div>
            {!locked && <button type="button" className="btn btn-sm" onClick={onClear}><X size={14} /> Change</button>}
          </div>
          <div className="meta">
            <span>📱 {customer.MobileNumber1 || customer.mobile}</span>
            {customer.City && <span>📍 {customer.City}</span>}
            {customer.Sales_Person && <span>Sales: {customer.Sales_Person}</span>}
          </div>
          {customer.Address && <div className="cell-sub" style={{ marginTop: 6 }}>{customer.Address}</div>}
        </div>
      ) : (
        <div className="cust-info empty"><div><span className="empty-avatar"><UserRound size={20} /></span><div className="empty-title">No customer selected</div><div className="empty-sub">Search by mobile number or customer name</div></div></div>
      )}
    </div>
  );
}
