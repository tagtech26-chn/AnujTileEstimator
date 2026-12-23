import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, UserRound, Briefcase, Calculator, Plus } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { LoadingState } from '../components/StateViews';
import { useAuth } from '../context/AuthContext';
import { customersApi, usersApi, salesPersonApi, tileApi } from '../services/api';
import { formatDate } from '../utils/format';

const MODULES = [
  { key: 'customers', to: '/customers', title: 'Customers', icon: Users, desc: 'Customer records and contact details.' },
  { key: 'users', to: '/users', title: 'Users', icon: UserRound, desc: 'Application users and access roles.', adminOnly: true },
  { key: 'sales', to: '/sales-persons', title: 'Sales Person', icon: Briefcase, desc: 'Sales team assigned to customers.' },
  { key: 'reports', to: '/tile-calculation', title: 'Tile Calculation', icon: Calculator, desc: 'Saved tile calculation documents.' },
];

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const safe = (p) => p.then((r) => r).catch(() => null);
      const [customers, users, sales, reports] = await Promise.all([
        safe(customersApi.list()), safe(usersApi.list()), safe(salesPersonApi.list()), safe(tileApi.reports()),
      ]);
      if (alive) setData({ customers, users, sales, reports });
    })();
    return () => { alive = false; };
  }, []);

  const count = (k) => (data?.[k] ? data[k].length : '–');
  const recent = (data?.reports || []).slice(0, 5);

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={`Welcome, ${user.userName}. ${isAdmin ? 'You are viewing records from all users.' : 'You are viewing the records you created.'}`}
        // actions={<Link to="/tile-calculation/new" className="btn btn-primary btn-lg"><Plus size={18} /> New Calculation</Link>}
      />

      <div className="module-grid">
        {MODULES.filter((m) => !m.adminOnly || isAdmin).map(({ key, to, title, icon: Icon, desc }) => (
          <Link key={key} to={to} className="module-card">
            <span className="module-icon"><Icon size={22} strokeWidth={1.5} /></span>
            <h3>{title}</h3>
            <div className="module-count">{data ? count(key) : '…'}</div>
            <div className="module-desc">{desc}</div>
          </Link>
        ))}
      </div>

      <div className="card">
        <div className="card-head">
          <h2 className="card-title">Recent calculations</h2>
          <Link to="/tile-calculation" className="btn btn-sm">View all</Link>
        </div>
        {!data ? <LoadingState /> : recent.length === 0 ? (
          <div className="state"><p>No calculations saved yet.</p></div>
        ) : (
          <div className="table-wrap">
            <table className="table stack">
              <thead><tr><th>Document</th><th>Customer</th><th>Group</th><th>Date</th><th className="actions" /></tr></thead>
              <tbody>
                {recent.map((r) => (
                  <tr key={r.Doc_Num}>
                    <td data-label="Document" className="cell-strong">{r.Doc_Num}</td>
                    <td data-label="Customer">{r.Cus_Name}</td>
                    <td data-label="Group">{r.Calculation_Group}</td>
                    <td data-label="Date">{formatDate(r.TC_Req_Date || r.Created_At)}</td>
                    <td className="actions"><Link className="btn btn-sm" to={`/tile-calculation/${encodeURIComponent(r.Doc_Num)}`}>View</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
