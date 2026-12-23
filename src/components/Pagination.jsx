// import { ChevronLeft, ChevronRight } from 'lucide-react';

// // 1 2 3 4 5 … 26 style window
// function windowOf(page, pages) {
//   if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
//   if (page <= 4) return [1, 2, 3, 4, 5, '…', pages];
//   if (page >= pages - 3) return [1, '…', pages - 4, pages - 3, pages - 2, pages - 1, pages];
//   return [1, '…', page - 1, page, page + 1, '…', pages];
// }

// export default function Pagination({ page, pageSize, total, onPage, noun = 'record' }) {
//   const pages = Math.max(1, Math.ceil(total / pageSize));
//   const plural = `${noun}s`;
//   if (total <= pageSize) return <div className="pagination"><span>Showing {total} {total === 1 ? noun : plural}</span></div>;

//   const from = (page - 1) * pageSize + 1;
//   const to = Math.min(total, page * pageSize);

//   return (
//     <div className="pagination">
//       <span>Showing {from} to {to} of {total} {plural}</span>
//       <div className="pages">
//         <button type="button" className="page-btn" disabled={page === 1} onClick={() => onPage(page - 1)} aria-label="Previous page"><ChevronLeft size={16} /></button>
//         {windowOf(page, pages).map((p, i) => (p === '…'
//           ? <span key={`gap${i}`} className="page-gap">…</span>
//           : <button key={p} type="button" className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => onPage(p)} aria-current={p === page ? 'page' : undefined}>{p}</button>))}
//         <button type="button" className="page-btn" disabled={page === pages} onClick={() => onPage(page + 1)} aria-label="Next page"><ChevronRight size={16} /></button>
//       </div>
//     </div>
//   );
// }


import { ChevronLeft, ChevronRight } from 'lucide-react';

function windowOf(page, pages) {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, '…', pages];
  if (page >= pages - 3) return [1, '…', pages - 4, pages - 3, pages - 2, pages - 1, pages];
  return [1, '…', page - 1, page, page + 1, '…', pages];
}

export default function Pagination({ page, pageSize = 5, total, onPage, noun = 'record' }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const plural = `${noun}s`;
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  return (
    <div className="pagination">
      <span>Showing {from} to {to} of {total} {total === 1 ? noun : plural}</span>
      <div className="pages">
        <button type="button" className="page-btn" disabled={page === 1} onClick={() => onPage(page - 1)} aria-label="Previous page"><ChevronLeft size={16} /></button>
        {windowOf(page, pages).map((p, i) => (p === '…'
          ? <span key={`gap${i}`} className="page-gap">…</span>
          : <button key={p} type="button" className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => onPage(p)} aria-current={p === page ? 'page' : undefined}>{p}</button>))}
        <button type="button" className="page-btn" disabled={page === pages} onClick={() => onPage(page + 1)} aria-label="Next page"><ChevronRight size={16} /></button>
      </div>
    </div>
  );
}
