import { useMemo } from 'react';
import { Users as UsersIcon, ShieldCheck, Building2, CalendarDays } from 'lucide-react';
import ResourcePage from '../components/ResourcePage';
import { initialOf } from '../components/DataTable';
import { addedThisMonth, distinct } from '../components/StatCards';
import { usersApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/format';
import { mobile, email, nullIfBlank, GENDERS } from '../utils/validators';

const ROLES = [{ value: 'Admin', label: 'Admin' }, { value: 'User', label: 'User' }];

// This page is only reachable by Admins (see Sidebar + the /users route guard in App.jsx),
// so every user here can be created, edited and deleted freely.
export default function Users() {
  const { user, isAdmin } = useAuth();

  const columns = useMemo(() => [
    { key: 'UserName', header: 'User', render: (r) => (<div className="person"><span className="avatar">{initialOf(r.UserName)}</span><div><div className="cell-strong">{r.UserName}</div><div className="cell-sub">{r.Email}</div></div></div>) },
    { key: 'MobileNumber1', header: 'Mobile' },
    { key: 'City', header: 'City' },
    { key: 'Role', header: 'Role', render: (r) => <span className={`badge ${String(r.Role).toLowerCase() === 'admin' ? 'badge-dark' : ''}`}>{r.Role}</span> },
    { key: 'CreatedAt', header: 'Created', render: (r) => formatDate(r.CreatedAt) },
  ], []);

  // Password is write-only: it is never returned by the API and never shown here.
  const buildFields = ({ mode }) => [
    { name: 'UserName', label: 'User Name', required: true, maxLength: 50 },
    { name: 'Email', label: 'Email (login)', required: true, type: 'email', maxLength: 50, validate: email },
    { name: 'MobileNumber1', label: 'Mobile Number', required: true, maxLength: 10, inputMode: 'numeric', digitsOnly: true, validate: mobile },
    { name: 'MobileNumber2', label: 'Alternate Mobile', maxLength: 10, inputMode: 'numeric', digitsOnly: true, validate: mobile },
    { name: 'Address', label: 'Address', required: true, maxLength: 255, full: true },
    { name: 'City', label: 'City', maxLength: 50 },
    { name: 'Gender', label: 'Gender', type: 'select', options: GENDERS },
    // Only admins may set roles; the backend enforces this too.
    { name: 'Role', label: 'Role', required: true, type: 'select', options: ROLES, disabled: !isAdmin },
    {
      name: 'Password', label: mode === 'add' ? 'Password' : 'New Password', type: 'password', required: mode === 'add', maxLength: 100,
      hint: mode === 'edit' ? 'Leave blank to keep the current password.' : undefined,
      validate: (v) => (v.length < 6 ? 'Use at least 6 characters.' : ''),
    },
  ];

  const toForm = (r) => ({
    UserName: r?.UserName ?? '', Email: r?.Email ?? '', MobileNumber1: r?.MobileNumber1 ?? '', MobileNumber2: r?.MobileNumber2 ?? '',
    Address: r?.Address ?? '', City: r?.City ?? '', Gender: r?.Gender ?? '', Role: r?.Role ?? 'User', Password: '',
  });

  const base = (v) => ({
    UserName: v.UserName.trim(), Address: v.Address.trim(), City: nullIfBlank(v.City),
    MobileNumber1: v.MobileNumber1.trim(), MobileNumber2: nullIfBlank(v.MobileNumber2),
    Gender: nullIfBlank(v.Gender), Email: v.Email.trim(), Role: v.Role,
  });

  return (
    <ResourcePage
      title="Users"
      subtitle={isAdmin ? 'Manage application users and their access level.' : 'Your account details.'}
      singular="User"
      noun="users"
      filterDefs={[{ key: 'City', label: 'City' }, { key: 'Role', label: 'Role' }]}
      stats={(rows) => [
        { label: 'Total Users', value: rows.length, icon: UsersIcon, tone: 'sand' },
        { label: 'Admins', value: rows.filter((r) => String(r.Role).toLowerCase() === 'admin').length, icon: ShieldCheck, tone: 'blue' },
        { label: 'Cities', value: distinct(rows, 'City'), icon: Building2, tone: 'green' },
        { label: 'Added This Month', value: addedThisMonth(rows, 'CreatedAt'), icon: CalendarDays, tone: 'rose' },
      ]}
      idKey="UserId"
      api={usersApi}
      columns={columns}
      buildFields={buildFields}
      toForm={toForm}
      toCreateDto={(v) => ({ ...base(v), Password: v.Password })}
      toUpdateDto={(v) => ({ ...base(v), Password: nullIfBlank(v.Password) })}
      searchKeys={['UserName', 'Email', 'MobileNumber1', 'City', 'Role']}
      canCreate={isAdmin}
      canEdit={(r) => isAdmin || r.UserId === user.userId}
      canDelete={(r) => isAdmin && r.UserId !== user.userId}
      emptyMessage="No users found."
      deleteMessage={(r) => `Delete user "${r.UserName}"? They will no longer be able to sign in.`}
      viewRows={(r) => [
        ['User Name', r.UserName], ['Email', r.Email],
        ['Mobile Number', r.MobileNumber1], ['Alternate Mobile', r.MobileNumber2],
        ['Address', r.Address, true], ['City', r.City], ['Gender', r.Gender], ['Role', r.Role],
      ]}
    />
  );
}
