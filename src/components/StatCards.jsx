/** Row of summary tiles shown above a list. items: [{ label, value, icon, tone }] */
export default function StatCards({ items }) {
  return (
    <section className="stat-row" aria-label="Summary">
      {items.map(({ label, value, icon: Icon, tone }) => (
        <div key={label} className={`stat-card tone-${tone || 'sand'}`}>
          <span className="stat-ico"><Icon size={26} strokeWidth={1.4} /></span>
          <div><small>{label}</small><b>{value}</b></div>
        </div>
      ))}
    </section>
  );
}

const sameMonth = (v) => {
  const d = new Date(v); const n = new Date();
  return !isNaN(d) && d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear();
};
export const addedThisMonth = (rows, key) => rows.filter((r) => sameMonth(r[key])).length;
export const distinct = (rows, key) => new Set(rows.map((r) => r[key]).filter(Boolean)).size;
