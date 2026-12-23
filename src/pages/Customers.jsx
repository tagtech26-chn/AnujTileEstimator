import { useCallback, useMemo } from 'react';
import { Users as UsersIcon, Building2, UserRoundCheck, CalendarDays } from 'lucide-react';
import ResourcePage from '../components/ResourcePage';
import { initialOf } from '../components/DataTable';
import { addedThisMonth, distinct } from '../components/StatCards';
import { customersApi, salesPersonApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/format';
import { mobile, email, nullIfBlank, GENDERS } from '../utils/validators';

export default function Customers() {
  const { user, isAdmin } = useAuth();

  const loadExtras = useCallback(async () => {
    const all = await salesPersonApi.list();
    const list = Array.isArray(all) ? all : [];
    return { salesPersons: isAdmin ? list : list.filter((s) => !s.Created_By || s.Created_By === user.userName) };
  }, [isAdmin, user.userName]);

  const columns = useMemo(() => {
    const c = [
      { key: 'Cus_Name', header: 'Customer', render: (r) => (<div className="person"><span className="avatar">{initialOf(r.Cus_Name)}</span><div><div className="cell-strong">{r.Cus_Name}</div><div className="cell-sub">{r.Email || ''}</div></div></div>) },
      { key: 'MobileNumber1', header: 'Mobile' },
      { key: 'City', header: 'City' },
      { key: 'Sales_Person', header: 'Sales Person' },
    ];
    if (isAdmin) c.push({ key: 'Created_By', header: 'Created By' });
    c.push({ key: 'Created_At', header: 'Created', render: (r) => formatDate(r.Created_At) });
    return c;
  }, [isAdmin]);

  // "Jaya - 9876543210". In edit mode the customer's current sales person always stays selectable.
  const salesOptions = (extras, row) => {
    const opts = (extras.salesPersons || []).map((s) => ({
      value: String(s.Sal_Id), label: s.MobileNumber1 ? `${s.Sal_Name} - ${s.MobileNumber1}` : s.Sal_Name,
    }));
    if (row?.Sales_Person_Id && !opts.some((o) => o.value === String(row.Sales_Person_Id))) {
      opts.unshift({ value: String(row.Sales_Person_Id), label: row.Sales_Person || `Sales person #${row.Sales_Person_Id}` });
    }
    return opts;
  };

  const buildFields = ({ extras, row }) => [
    { name: 'Cus_Name', label: 'Customer Name', required: true, maxLength: 40, placeholder: 'e.g. Pushparaj' },
    { name: 'MobileNumber1', label: 'Mobile Number', required: true, maxLength: 10, inputMode: 'numeric', digitsOnly: true, validate: mobile, placeholder: '10-digit mobile' },
    { name: 'MobileNumber2', label: 'Alternate Mobile', maxLength: 10, inputMode: 'numeric', digitsOnly: true, validate: mobile },
    { name: 'Email', label: 'Email', type: 'email', maxLength: 50, validate: email },
    { name: 'Address', label: 'Address', required: true, maxLength: 150, full: true },
    { name: 'City', label: 'City', maxLength: 50 },
    { name: 'Gender', label: 'Gender', type: 'select', options: GENDERS },
    {
      name: 'Sales_Person_Id', label: 'Sales Person', required: true, type: 'select', full: true,
      options: salesOptions(extras, row),
      hint: salesOptions(extras, row).length ? undefined : 'No sales persons found. Add one in the Sales Person module first.',
    },
  ];

  const toForm = (r) => ({
    Cus_Name: r?.Cus_Name ?? '', MobileNumber1: r?.MobileNumber1 ?? '', MobileNumber2: r?.MobileNumber2 ?? '',
    Email: r?.Email ?? '', Address: r?.Address ?? '', City: r?.City ?? '', Gender: r?.Gender ?? '',
    Sales_Person_Id: r?.Sales_Person_Id ? String(r.Sales_Person_Id) : '',
  });

  const common = (v, extras, row) => {
    const sp = (extras.salesPersons || []).find((s) => String(s.Sal_Id) === String(v.Sales_Person_Id));
    const spName = sp?.Sal_Name || (String(row?.Sales_Person_Id) === String(v.Sales_Person_Id) ? row?.Sales_Person : '') || '';
    return {
      Cus_Name: v.Cus_Name.trim(), Address: v.Address.trim(), City: nullIfBlank(v.City), Gender: nullIfBlank(v.Gender),
      MobileNumber1: v.MobileNumber1.trim(), MobileNumber2: nullIfBlank(v.MobileNumber2), Email: nullIfBlank(v.Email),
      Sales_Person_Id: Number(v.Sales_Person_Id), Sales_Person: spName,
    };
  };

  return (
    <ResourcePage
      title="Customers"
      subtitle="Manage your customers efficiently. Add, edit and keep track of customer details."
      singular="Customer"
      idKey="Cus_Id"
      api={customersApi}
      columns={columns}
      buildFields={buildFields}
      toForm={toForm}
      toCreateDto={(v, ex) => ({ ...common(v, ex), Created_By: user.userName })}
      toUpdateDto={(v, ex, row) => ({ ...common(v, ex, row), Updated_By: user.userName })}
      noun="customers"
      searchPlaceholder="Search by customer name, mobile or city..."
      filterDefs={[{ key: 'City', label: 'City' }, { key: 'Sales_Person', label: 'Sales Person' }]}
      stats={(rows) => [
        { label: 'Total Customers', value: rows.length, icon: UsersIcon, tone: 'sand' },
        { label: 'Cities', value: distinct(rows, 'City'), icon: Building2, tone: 'blue' },
        { label: 'Sales Persons', value: distinct(rows, 'Sales_Person'), icon: UserRoundCheck, tone: 'green' },
        { label: 'Added This Month', value: addedThisMonth(rows, 'Created_At'), icon: CalendarDays, tone: 'rose' },
      ]}
      searchKeys={['Cus_Name', 'MobileNumber1', 'MobileNumber2', 'Email', 'City', 'Sales_Person', 'Created_By']}
      loadExtras={loadExtras}
      emptyMessage="Add your first customer to start creating tile calculations."
      deleteMessage={(r) => `Delete customer "${r.Cus_Name}"? Customers that already have saved calculations cannot be deleted.`}
      viewRows={(r) => [
        ['Customer Name', r.Cus_Name], ['Mobile Number', r.MobileNumber1],
        ['Alternate Mobile', r.MobileNumber2], ['Email', r.Email],
        ['Address', r.Address, true], ['City', r.City], ['Gender', r.Gender],
        // ['Sales Person', r.Sales_Person], ['Created By', r.Created_By], ['Updated By', r.Updated_By],
         ['Sales Person', r.Sales_Person],
      ]}
    />
  );
}
