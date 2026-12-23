import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Printer, Trash2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import ConfirmDialog from '../components/ConfirmDialog';
import LineDetails from '../components/calculator/LineDetails';
import { LoadingState, ErrorState } from '../components/StateViews';
import { useToast } from '../context/ToastContext';
import { tileApi } from '../services/api';
import { formatDate } from '../utils/format';

export default function CalculationView() {
  const { docNum } = useParams();
  const toast = useToast();
  const navigate = useNavigate();
  const [doc, setDoc] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setDoc(await tileApi.get(docNum)); }
    catch (e) { setError(e.status === 404 ? 'This calculation was not found, or you do not have access to it.' : e.message); }
    finally { setLoading(false); }
  }, [docNum]);
  useEffect(() => { load(); }, [load]);

  async function doDelete() {
    setBusy(true);
    try {
      await tileApi.remove(docNum);
      toast.success(`Document ${docNum} deleted.`);
      navigate('/tile-calculation');
    } catch (e) { toast.error(e.message); setConfirm(false); setBusy(false); }
  }

  const back = <Link to="/tile-calculation" className="btn btn-lg no-print"><ArrowLeft size={18} /> Back</Link>;
  if (loading) return <><PageHeader title="Calculation" actions={back} /><LoadingState /></>;
  if (error) return <><PageHeader title="Calculation" actions={back} /><div className="card"><ErrorState message={error} onRetry={load} /></div></>;

  const { header: h, lines } = doc;
  const enc = encodeURIComponent(h.Doc_Num);

  return (
    <>
      <PageHeader
        title={h.Doc_Num}
        titleClass="doc"
        subtitle={`Tile calculation for ${h.CustomerName || 'customer'}`}
        actions={(
          <>
            {back}
            <button type="button" className="btn btn-lg" onClick={() => window.print()}><Printer size={18} /> Print</button>
            <Link to={`/tile-calculation/${enc}/edit`} className="btn btn-primary btn-lg"><Pencil size={18} /> Edit</Link>
            <button type="button" className="btn btn-lg" onClick={() => setConfirm(true)}><Trash2 size={18} /> Delete</button>
          </>
        )}
      />

      <div className="card">
        <dl className="doc-meta">
          <div><dt>Customer</dt><dd>{h.CustomerName || '-'}</dd></div>
          <div><dt>Mobile</dt><dd>{h.MobileNumber || '-'}</dd></div>
          <div><dt>Request Date</dt><dd>{formatDate(h.TC_Req_Date)}</dd></div>
          <div><dt>Requested By</dt><dd>{h.TC_Req_By || '-'}</dd></div>
          <div><dt>Group</dt><dd>{h.Calculation_Group || '-'}</dd></div>
          <div><dt>Status</dt><dd>{h.Status || '-'}</dd></div>
          {/* <div><dt>Created By</dt><dd>{h.Created_By || '-'}</dd></div>
          <div><dt>Updated By</dt><dd>{h.Updated_By || '-'}</dd></div> */}
        </dl>
      </div>

      {lines.length === 0 ? <div className="card" style={{ marginTop: 18 }}><div className="state"><p>This document has no calculation lines.</p></div></div>
        : lines.map((l) => <LineDetails key={l.TC_LN_ID} line={l} />)}

      <p className="cell-sub" style={{ marginTop: 18 }}>This may vary based on your actual need. This is only an approximate calculation.</p>

      {confirm && (
        <ConfirmDialog
          title="Delete calculation"
          message={`Delete document ${h.Doc_Num}? All of its calculation lines will be removed. This cannot be undone.`}
          busy={busy} onConfirm={doDelete} onCancel={() => setConfirm(false)}
        />
      )}
    </>
  );
}
