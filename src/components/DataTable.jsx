import { useEffect, useState } from 'react';
import Pagination from './Pagination';

/** First letter(s) of a name for the round avatar */
export const initialOf = (name) => String(name || '?').trim().charAt(0).toUpperCase() || '?';

export default function DataTable({ columns, rows, rowKey, actions, pageSize = 5, resetKey, numbered = true, noun = 'record' }) {
  const [page, setPage] = useState(1);
  useEffect(() => { setPage(1); }, [resetKey, rows.length]);

  const start = (page - 1) * pageSize;
  const slice = rows.slice(start, start + pageSize);

  return (
    <>
      <div className="table-wrap">
        <table className="table stack">
          <thead>
            <tr>
              {numbered && <th className="col-index">S.NO</th>}
              {columns.map((c) => <th key={c.key} className={c.className}>{c.header}</th>)}
              {actions && <th className="actions">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {slice.map((row, i) => (
              <tr key={row[rowKey]}>
                {numbered && <td className="col-index" data-label="S.NO">{start + i + 1}</td>}
                {columns.map((c) => (
                  <td key={c.key} data-label={c.header} className={c.className}>
                    {c.render ? c.render(row) : (row[c.key] ?? '-')}
                  </td>
                ))}
                {actions && <td className="actions"><div className="row-actions">{actions(row)}</div></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={page} pageSize={pageSize} total={rows.length} onPage={setPage} noun={noun} />
    </>
  );
}
