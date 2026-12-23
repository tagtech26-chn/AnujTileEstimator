import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Search, Pencil, Trash2, Eye, Filter, ChevronDown } from 'lucide-react';
import PageHeader from './PageHeader';
import DataTable from './DataTable';
import StatCards from './StatCards';
import Modal from './Modal';
import ConfirmDialog from './ConfirmDialog';
import Field from './Field';
import { LoadingState, ErrorState, EmptyState } from './StateViews';
import { useToast } from '../context/ToastContext';

/**
 * Config-driven list + add/edit/view/delete page used by Customers, Users and Sales Person.
 * All data access goes through the `api` object passed in (services/api.js).
 */
export default function ResourcePage({
  title, subtitle, singular, idKey, api, columns, buildFields, toForm, toCreateDto, toUpdateDto,
  viewRows, searchKeys, canCreate = true, canEdit = () => true, canDelete = () => true,
  loadExtras, deleteMessage, emptyMessage, stats, filterDefs = [], noun, searchPlaceholder,
}) {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [extras, setExtras] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [formState, setFormState] = useState(null);   // { mode: 'add'|'edit', row }
  const [viewRow, setViewRow] = useState(null);
  const [confirmRow, setConfirmRow] = useState(null);
  const [busy, setBusy] = useState(false);
  const [filters, setFilters] = useState({});
  const [filtersOpen, setFiltersOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [data, ex] = await Promise.all([api.list(), loadExtras ? loadExtras() : Promise.resolve({})]);
      setRows(Array.isArray(data) ? data : []);
      setExtras(ex || {});
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [api, loadExtras]);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (Object.entries(filters).some(([k, v]) => v && String(r[k] ?? '') !== v)) return false;
      return !q || searchKeys.some((k) => String(r[k] ?? '').toLowerCase().includes(q));
    });
  }, [rows, query, searchKeys, filters]);

  const filterOptions = useMemo(() => filterDefs.map((f) => ({
    ...f, values: [...new Set(rows.map((r) => r[f.key]).filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b))),
  })), [rows, filterDefs]);
  const activeFilters = Object.values(filters).filter(Boolean).length;
  const what = noun || title.toLowerCase();

  async function handleDelete() {
    setBusy(true);
    try {
      await api.remove(confirmRow[idKey]);
      toast.success(`${singular} deleted successfully.`);
      setConfirmRow(null);
      await load();
    } catch (e) {
      toast.error(e.message);
      setConfirmRow(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Dashboard', to: '/' }, { label: title }]}
        title={title}
        subtitle={subtitle}
      />

      {stats && !loading && !error && <StatCards items={stats(rows)} />}

      <div className="card list-card">
        <div className="toolbar">
          <div className="search">
            <Search size={17} />
            <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={searchPlaceholder ?? `Search ${what}…`} aria-label="Search" />
          </div>
          <div className="toolbar-right">
            {filterOptions.length > 0 && (
              <div className="filter-menu">
                <button type="button" className={`btn filter-btn ${activeFilters ? 'has-active' : ''}`} onClick={() => setFiltersOpen((o) => !o)} aria-expanded={filtersOpen}>
                  <Filter size={16} /> Filters{activeFilters ? ` (${activeFilters})` : ''} <ChevronDown size={15} />
                </button>
                {filtersOpen && (
                  <div className="filter-pop">
                    {filterOptions.map((f) => (
                      <label key={f.key} className="filter-row">
                        <span>{f.label}</span>
                        <select className="select" value={filters[f.key] || ''} onChange={(e) => setFilters((s) => ({ ...s, [f.key]: e.target.value }))}>
                          <option value="">All</option>
                          {f.values.map((v) => <option key={v} value={v}>{v}</option>)}
                        </select>
                      </label>
                    ))}
                    {activeFilters > 0 && <button type="button" className="btn btn-sm btn-ghost" onClick={() => setFilters({})}>Clear filters</button>}
                  </div>
                )}
              </div>
            )}
            {canCreate && (
              <button type="button" className="btn btn-primary" onClick={() => setFormState({ mode: 'add', row: null })}>
                <Plus size={18} /> Add {singular}
              </button>
            )}
          </div>
        </div>

        {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={load} /> : filtered.length === 0 ? (
          <EmptyState
            title={rows.length ? 'No matching records' : `No ${title.toLowerCase()} yet`}
            message={rows.length ? 'Try a different search term.' : emptyMessage}
            action={!rows.length && canCreate ? <button type="button" className="btn btn-primary" onClick={() => setFormState({ mode: 'add', row: null })}><Plus size={16} /> Add {singular}</button> : null}
          />
        ) : (
          <DataTable
            columns={columns}
            rows={filtered}
            rowKey={idKey}
            resetKey={query + JSON.stringify(filters)}
            noun={singular.toLowerCase()}
            actions={(row) => (
              <>
                <button type="button" className="icon-btn" title="View" aria-label="View" onClick={() => setViewRow(row)}><Eye size={16} /></button>
                {canEdit(row) && <button type="button" className="icon-btn" title="Edit" aria-label="Edit" onClick={() => setFormState({ mode: 'edit', row })}><Pencil size={16} /></button>}
                {canDelete(row) && <button type="button" className="icon-btn danger" title="Delete" aria-label="Delete" onClick={() => setConfirmRow(row)}><Trash2 size={16} /></button>}
              </>
            )}
          />
        )}
      </div>

      {formState && (
        <ResourceForm
          singular={singular}
          mode={formState.mode}
          row={formState.row}
          extras={extras}
          buildFields={buildFields}
          toForm={toForm}
          onClose={() => setFormState(null)}
          onSubmit={async (values) => {
            if (formState.mode === 'add') await api.create(toCreateDto(values, extras));
            else await api.update(formState.row[idKey], toUpdateDto(values, extras, formState.row));
            toast.success(`${singular} ${formState.mode === 'add' ? 'created' : 'updated'} successfully.`);
            setFormState(null);
            await load();
          }}
        />
      )}

      {viewRow && (
        <Modal title={`${singular} details`} onClose={() => setViewRow(null)} footer={<button type="button" className="btn" onClick={() => setViewRow(null)}>Close</button>}>
          <dl className="dl">
            {viewRows(viewRow, extras).map(([label, value, full]) => (
              <div key={label} className={full ? 'full' : ''}>
                <dt>{label}</dt>
                <dd>{value === null || value === undefined || value === '' ? '-' : value}</dd>
              </div>
            ))}
          </dl>
        </Modal>
      )}

      {confirmRow && (
        <ConfirmDialog
          title={`Delete ${singular.toLowerCase()}`}
          message={deleteMessage ? deleteMessage(confirmRow) : `Are you sure you want to delete this ${singular.toLowerCase()}? This action cannot be undone.`}
          busy={busy}
          onConfirm={handleDelete}
          onCancel={() => setConfirmRow(null)}
        />
      )}
    </>
  );
}

/* ------------------------------ add / edit form ------------------------- */
function ResourceForm({ singular, mode, row, extras, buildFields, toForm, onClose, onSubmit }) {
  const fields = useMemo(() => buildFields({ mode, extras, row }), [buildFields, mode, extras, row]);
  const [values, setValues] = useState(() => toForm(row));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');

  const set = (name, v) => {
    setValues((s) => ({ ...s, [name]: v }));
    setErrors((e) => (e[name] ? { ...e, [name]: '' } : e));
  };

  function validate() {
    const errs = {};
    for (const f of fields) {
      const v = String(values[f.name] ?? '').trim();
      if (f.required && !v) { errs[f.name] = `${f.label} is required.`; continue; }
      if (v && f.validate) {
        const msg = f.validate(v, values);
        if (msg) errs[f.name] = msg;
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function submit(e) {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;
    setSaving(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setServerError(err.message);
      setSaving(false);
    }
  }

  return (
    <Modal
      title={`${mode === 'add' ? 'Add' : 'Edit'} ${singular}`}
      onClose={saving ? undefined : onClose}
      footer={(
        <>
          <button type="button" className="btn" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" form="resource-form" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : mode === 'add' ? `Create ${singular}` : 'Save changes'}</button>
        </>
      )}
    >
      <form id="resource-form" onSubmit={submit} noValidate>
        {serverError && <div className="alert alert-error" role="alert" style={{ marginBottom: 16 }}>{serverError}</div>}
        <div className="form-grid">
          {fields.map((f) => (
            <Field key={f.name} label={f.label} required={f.required} error={errors[f.name]} hint={f.hint} className={f.full ? 'full' : ''} htmlFor={`f-${f.name}`}>
              {f.type === 'select' ? (
                <select id={`f-${f.name}`} className="select" value={values[f.name] ?? ''} disabled={f.disabled} onChange={(e) => set(f.name, e.target.value)}>
                  <option value="">{f.placeholder || `Select ${f.label.toLowerCase()}`}</option>
                  {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : (
                <input
                  id={`f-${f.name}`} className="input" type={f.type || 'text'} value={values[f.name] ?? ''}
                  placeholder={f.placeholder} maxLength={f.maxLength} inputMode={f.inputMode} autoComplete={f.type === 'password' ? 'new-password' : 'off'}
                  disabled={f.disabled} onChange={(e) => set(f.name, f.digitsOnly ? e.target.value.replace(/\D/g, '') : e.target.value)}
                />
              )}
            </Field>
          ))}
        </div>
      </form>
    </Modal>
  );
}
