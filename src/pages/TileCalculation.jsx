import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, Eye } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import DataTable from '../components/DataTable';
import ConfirmDialog from '../components/ConfirmDialog';
import { LoadingState, ErrorState, EmptyState } from '../components/StateViews';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { tileApi } from '../services/api';
import { formatDate } from '../utils/format';

/** Tile Calculation module: saved calculation documents (report list). */
export default function TileCalculation() {
  const { isAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('');
  const [confirmRow, setConfirmRow] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setRows(await tileApi.reports()); } catch (e) { setError(e.message); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const groups = useMemo(() => [...new Set(rows.map((r) => r.Calculation_Group).filter(Boolean))].sort(), [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (group && r.Calculation_Group !== group) return false;
      if (!q) return true;
      return [r.Doc_Num, r.Cus_Name, r.MobileNumber1, r.TC_Req_By, r.Created_By, r.Status]
        .some((x) => String(x ?? '').toLowerCase().includes(q));
    });
  }, [rows, query, group]);

  const columns = useMemo(() => {
    const c = [
      { key: 'Doc_Num', header: 'Document No.', render: (r) => <span className="cell-strong">{r.Doc_Num}</span> },
      { key: 'Cus_Name', header: 'Customer' },
      { key: 'MobileNumber1', header: 'Mobile' },
      { key: 'TC_Req_Date', header: 'Request Date', render: (r) => formatDate(r.TC_Req_Date) },
      { key: 'TC_Req_By', header: 'Requested By' },
      { key: 'Calculation_Group', header: 'Group', render: (r) => <span className="badge">{r.Calculation_Group}</span> },
      { key: 'Status', header: 'Status', render: (r) => <span className={`badge ${String(r.Status).toLowerCase() === 'active' ? 'badge-ok' : ''}`}>{r.Status}</span> },
    ];
    if (isAdmin) c.push({ key: 'Created_By', header: 'Created By' });
    return c;
  }, [isAdmin]);

  async function doDelete() {
    setBusy(true);
    try {
      await tileApi.remove(confirmRow.Doc_Num);
      toast.success(`Document ${confirmRow.Doc_Num} deleted.`);
      setConfirmRow(null);
      await load();
    } catch (e) {
      toast.error(e.message); setConfirmRow(null);
    } finally { setBusy(false); }
  }

  const enc = (d) => encodeURIComponent(d);

  return (
    <>
      <PageHeader
        title="Tile Calculation"
        subtitle={isAdmin ? 'All saved tile calculation documents across users.' : 'Tile calculation documents you have created.'}
        // actions={}
      />

      <div className="card">
        <div className="toolbar">
          <div className="search">
            <Search size={17} />
            <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search document, customer, mobile…" aria-label="Search" />
          </div>
          <div className="filters">
            <select className="select" value={group} onChange={(e) => setGroup(e.target.value)} aria-label="Filter by group">
              <option value="">All groups</option>
              {groups.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            {!loading && !error && <span className="cell-sub">{filtered.length} of {rows.length}</span>}
            <Link to="/tile-calculation/new" className="btn btn-primary btn-lg"><Plus size={18} /> New Calculation</Link>
          </div>
        </div>

        {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={load} /> : filtered.length === 0 ? (
          <EmptyState
            title={rows.length ? 'No matching calculations' : 'No calculations saved yet'}
            message={rows.length ? 'Try a different search or filter.' : 'Create your first tile calculation for a customer.'}
            action={!rows.length ? <Link to="/tile-calculation/new" className="btn btn-primary"><Plus size={16} /> New Calculation</Link> : null}
          />
        ) : (
          <DataTable
            columns={columns} rows={filtered} rowKey="Doc_Num" resetKey={`${query}|${group}`}
            actions={(r) => (
              <>
                <button type="button" className="icon-btn" title="View" aria-label="View" onClick={() => navigate(`/tile-calculation/${enc(r.Doc_Num)}`)}><Eye size={16} /></button>
                <button type="button" className="icon-btn" title="Edit" aria-label="Edit" onClick={() => navigate(`/tile-calculation/${enc(r.Doc_Num)}/edit`)}><Pencil size={16} /></button>
                <button type="button" className="icon-btn danger" title="Delete" aria-label="Delete" onClick={() => setConfirmRow(r)}><Trash2 size={16} /></button>
              </>
            )}
          />
        )}
      </div>

      {confirmRow && (
        <ConfirmDialog
          title="Delete calculation"
          message={`Delete document ${confirmRow.Doc_Num} for ${confirmRow.Cus_Name}? All of its calculation lines will be removed. This cannot be undone.`}
          busy={busy} onConfirm={doDelete} onCancel={() => setConfirmRow(null)}
        />
      )}
    </>
  );
}
