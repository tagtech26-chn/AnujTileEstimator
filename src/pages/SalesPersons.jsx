import { useMemo } from 'react';
import { Briefcase, Building2, CalendarDays } from 'lucide-react';
import ResourcePage from '../components/ResourcePage';
import { initialOf } from '../components/DataTable';
import { addedThisMonth, distinct } from '../components/StatCards';
import { salesPersonApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/format';
import { mobile, email, nullIfBlank, GENDERS } from '../utils/validators';

const buildFields = () => [
  { name: 'Sal_Name', label: 'Name', required: true, maxLength: 40 },
  { name: 'MobileNumber1', label: 'Mobile Number', required: true, maxLength: 10, inputMode: 'numeric', digitsOnly: true, validate: mobile },
  { name: 'MobileNumber2', label: 'Alternate Mobile', maxLength: 10, inputMode: 'numeric', digitsOnly: true, validate: mobile },
  { name: 'Email', label: 'Email', type: 'email', maxLength: 50, validate: email },
  { name: 'Sal_Address', label: 'Address', required: true, maxLength: 150, full: true },
  { name: 'City', label: 'City', maxLength: 50 },
  { name: 'Gender', label: 'Gender', type: 'select', options: GENDERS },
];

const toForm = (r) => ({
  Sal_Name: r?.Sal_Name ?? '', MobileNumber1: r?.MobileNumber1 ?? '', MobileNumber2: r?.MobileNumber2 ?? '',
  Email: r?.Email ?? '', Sal_Address: r?.Sal_Address ?? '', City: r?.City ?? '', Gender: r?.Gender ?? '',
});

const common = (v) => ({
  Sal_Name: v.Sal_Name.trim(), Sal_Address: v.Sal_Address.trim(), City: nullIfBlank(v.City),
  MobileNumber1: v.MobileNumber1.trim(), MobileNumber2: nullIfBlank(v.MobileNumber2),
  Email: nullIfBlank(v.Email), Gender: nullIfBlank(v.Gender),
});

export default function SalesPersons() {
  const { user, isAdmin } = useAuth();

  const columns = useMemo(() => {
    const c = [
      { key: 'Sal_Name', header: 'Name', render: (r) => (<div className="person"><span className="avatar">{initialOf(r.Sal_Name)}</span><div><div className="cell-strong">{r.Sal_Name}</div><div className="cell-sub">{r.Email || ''}</div></div></div>) },
      { key: 'MobileNumber1', header: 'Mobile' },
      { key: 'City', header: 'City' },
    ];
    if (isAdmin) c.push({ key: 'Created_By', header: 'Created By' });
    c.push({ key: 'Created_At', header: 'Created', render: (r) => formatDate(r.Created_At) });
    return c;
  }, [isAdmin]);

  return (
    <ResourcePage
      title="Sales Person"
      subtitle={isAdmin ? 'All sales persons. Assign them to customers when registering.' : 'Sales persons you have created. Assign them to customers when registering.'}
      singular="Sales Person"
      noun="sales persons"
      filterDefs={[{ key: 'City', label: 'City' }]}
      stats={(rows) => [
        { label: 'Total Sales Persons', value: rows.length, icon: Briefcase, tone: 'sand' },
        { label: 'Cities', value: distinct(rows, 'City'), icon: Building2, tone: 'blue' },
        { label: 'Added This Month', value: addedThisMonth(rows, 'Created_At'), icon: CalendarDays, tone: 'rose' },
      ]}
      idKey="Sal_Id"
      api={salesPersonApi}
      columns={columns}
      buildFields={buildFields}
      toForm={toForm}
      toCreateDto={(v) => ({ ...common(v), Created_By: user.userName })}
      toUpdateDto={(v) => ({ ...common(v), Updated_By: user.userName })}
      searchKeys={['Sal_Name', 'MobileNumber1', 'MobileNumber2', 'Email', 'City', 'Created_By']}
      emptyMessage="Add a sales person so they can be assigned to customers."
      deleteMessage={(r) => `Delete sales person "${r.Sal_Name}"? This action cannot be undone.`}
      viewRows={(r) => [
        ['Name', r.Sal_Name], ['Mobile Number', r.MobileNumber1],
        ['Alternate Mobile', r.MobileNumber2], ['Email', r.Email],
        ['Address', r.Sal_Address, true], ['City', r.City], ['Gender', r.Gender],
        // ['Created By', r.Created_By], ['Updated By', r.Updated_By],
      ]}
    />
  );
}
