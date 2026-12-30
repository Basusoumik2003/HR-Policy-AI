import React, { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { Pencil, UserCheck, UserPlus, UserX } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ActionMenu } from '../../components/common/ActionMenu';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { FormDialog } from '../../components/common/FormDialog';
import { PageHeader } from '../../components/common/PageHeader';
import { SearchInput } from '../../components/common/SearchInput';
import { StatusBadge } from '../../components/common/StatusBadge';
import { UserAvatar } from '../../components/common/UserAvatar';
import { DataTable, DataTableColumn } from '../../components/tables/DataTable';
import { useApp } from '../../contexts/AppContext';
import { UserProfile, UserRole } from '../../types';
import { formatDate, formatRoleLabel } from '../../utils/formatters';

const userSchema = z.object({
  name: z.string().min(2, 'Full name is required'),
  employeeId: z.string().min(3, 'Employee ID is required'),
  email: z.string().email('Valid work email is required'),
  department: z.string().min(2, 'Department is required'),
  designation: z.string().min(2, 'Designation is required'),
  reportingManager: z.string().min(2, 'Reporting manager is required'),
  role: z.enum(['employee', 'hr_admin', 'super_admin']),
  password: z.string().optional(),
});

type UserFormValues = z.infer<typeof userSchema>;

export const AdminUsersPage: React.FC = () => {
  const { users, addUser, updateUser, toggleUserStatus } = useApp();
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('ALL');
  const [roleFilter, setRoleFilter] = useState('ALL');

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [statusTarget, setStatusTarget] = useState<UserProfile | null>(null);

  const departments = useMemo(
    () => Array.from(new Set(users.map((u) => u.department))).sort(),
    [users]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (
        q &&
        !u.name.toLowerCase().includes(q) &&
        !u.email.toLowerCase().includes(q) &&
        !u.employeeId.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (department !== 'ALL' && u.department !== department) return false;
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
      return true;
    });
  }, [users, search, department, roleFilter]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: '',
      employeeId: '',
      email: '',
      department: 'Product Engineering',
      designation: '',
      reportingManager: 'Maya Lin',
      role: 'employee',
      password: '',
    },
  });

  const openAdd = () => {
    setEditingUser(null);
    reset({
      name: '',
      employeeId: `EMP-${Math.floor(2200 + Math.random() * 700)}`,
      email: '',
      department: 'Product Engineering',
      designation: '',
      reportingManager: 'Maya Lin',
      role: 'employee',
      password: '',
    });
    setFormOpen(true);
  };

  const openEdit = (user: UserProfile) => {
    setEditingUser(user);
    reset({
      name: user.name,
      employeeId: user.employeeId,
      email: user.email,
      department: user.department,
      designation: user.designation,
      reportingManager: user.reportingManager,
      role: user.role,
      password: '',
    });
    setFormOpen(true);
  };

  const onSubmit = (values: UserFormValues) => {
    if (editingUser) {
      const { password: _password, ...profilePatch } = values;
      updateUser(editingUser.id, profilePatch);
    } else {
      if (!values.password || values.password.length < 8) return;
      addUser({
        ...values,
        joiningDate: new Date().toISOString().slice(0, 10),
        status: 'Active',
        preferredLanguage: 'English',
        password: values.password!,
      });
    }
    setFormOpen(false);
  };

  const columns: DataTableColumn<UserProfile>[] = [
    {
      key: 'name',
      header: 'Employee Name',
      sortable: true,
      render: (u) => (
        <div className="flex items-center gap-2.5 min-w-[180px]">
          <UserAvatar name={u.name} color={u.avatarColor} size={32} />
          <div>
            <p className="font-semibold text-[#101410] whitespace-nowrap">{u.name}</p>
            <p className="text-[12px] text-[#5E5E61]">{u.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'employeeId',
      header: 'Employee ID',
      sortable: true,
      render: (u) => <span className="tabular-nums font-medium">{u.employeeId}</span>,
    },
    {
      key: 'department',
      header: 'Department',
      sortable: true,
      render: (u) => u.department,
    },
    {
      key: 'designation',
      header: 'Designation',
      sortable: true,
      hideOnTablet: true,
      render: (u) => u.designation,
    },
    {
      key: 'role',
      header: 'Role',
      sortable: true,
      render: (u) => (
        <span className="text-[12.5px] font-semibold text-[#08482D] bg-[#EAF2DF] px-2.5 py-0.5 rounded-full whitespace-nowrap">
          {formatRoleLabel(u.role)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Account Status',
      sortable: true,
      render: (u) => <StatusBadge status={u.status} />,
    },
    {
      key: 'joiningDate',
      header: 'Joined Date',
      sortable: true,
      hideOnTablet: true,
      render: (u) => <span className="tabular-nums text-[#5E5E61]">{formatDate(u.joiningDate)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (u) => (
        <div className="inline-flex items-center gap-1 justify-end">
          <button
            type="button"
            title="Edit User"
            aria-label={`Edit ${u.name}`}
            onClick={() => openEdit(u)}
            className="w-8 h-8 inline-flex items-center justify-center rounded-[8px] text-[#5E5E61] hover:bg-[#EDF3E4] hover:text-[#08482D] transition-colors duration-150"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            title={u.status === 'Active' ? 'Deactivate User' : 'Reactivate User'}
            aria-label={u.status === 'Active' ? `Deactivate ${u.name}` : `Reactivate ${u.name}`}
            onClick={() => setStatusTarget(u)}
            className={`w-8 h-8 inline-flex items-center justify-center rounded-[8px] transition-colors duration-150 ${
              u.status === 'Active'
                ? 'text-[#5E5E61] hover:bg-[#FCEAEA] hover:text-[#C74646]'
                : 'text-[#238653] hover:bg-[#E6F4EC]'
            }`}
          >
            {u.status === 'Active' ? (
              <UserX className="w-4 h-4" />
            ) : (
              <UserCheck className="w-4 h-4" />
            )}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        subtitle="Manage employee directory accounts, portal roles, and active status."
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'User Management' }]}
        actions={
          <Button
            variant="contained"
            startIcon={<UserPlus className="w-4 h-4" />}
            onClick={openAdd}
            className="w-full sm:w-auto"
          >
            Add User
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center gap-2.5">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search name, email, or employee ID..."
          className="sm:col-span-2 lg:w-72"
        />
        <FilterDropdown
          label="Department"
          value={department}
          onChange={setDepartment}
          className="w-full lg:w-auto"
          options={[
            { label: 'All Departments', value: 'ALL' },
            ...departments.map((d) => ({ label: d, value: d })),
          ]}
        />
        <FilterDropdown
          label="Role"
          value={roleFilter}
          onChange={setRoleFilter}
          className="w-full lg:w-auto"
          options={[
            { label: 'All Roles', value: 'ALL' },
            { label: 'Employee', value: 'employee' },
            { label: 'HR Admin', value: 'hr_admin' },
            { label: 'Super Admin', value: 'super_admin' },
          ]}
        />
      </div>

      <DataTable
        rows={filtered}
        columns={columns}
        getRowKey={(u) => u.id}
        pageSize={8}
        renderMobileCard={(u) => (
          <div className="bg-white border border-[#E3E9DD] rounded-[14px] p-4 space-y-3 transition-[border-color,box-shadow] duration-200 hover:border-[#CFD9C6] hover:shadow-[0_6px_18px_rgba(8,72,45,0.06)]">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <UserAvatar name={u.name} color={u.avatarColor} size={40} />
                <div className="min-w-0">
                  <p className="font-semibold text-[15px] text-[#101410] truncate">{u.name}</p>
                  <p className="text-[12.5px] text-[#5E5E61] break-anywhere">{u.email}</p>
                </div>
              </div>
              <ActionMenu
                ariaLabel={`Actions for ${u.name}`}
                items={[
                  {
                    label: 'Edit User',
                    icon: <Pencil className="w-4 h-4" />,
                    onClick: () => openEdit(u),
                  },
                  {
                    label: u.status === 'Active' ? 'Deactivate User' : 'Reactivate User',
                    icon:
                      u.status === 'Active' ? (
                        <UserX className="w-4 h-4" />
                      ) : (
                        <UserCheck className="w-4 h-4" />
                      ),
                    tone: u.status === 'Active' ? 'danger' : 'primary',
                    onClick: () => setStatusTarget(u),
                  },
                ]}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-semibold text-[#08482D] bg-[#EAF2DF] px-2.5 py-0.5 rounded-full">
                {formatRoleLabel(u.role)}
              </span>
              <StatusBadge status={u.status} />
              <span className="text-[12px] text-[#5E5E61] tabular-nums ml-auto">
                {u.employeeId}
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-2 text-[12px] pt-2.5 border-t border-[#EDF1E9]">
              <div>
                <dt className="text-[#5E5E61]">Department</dt>
                <dd className="font-medium text-[#101410] mt-0.5">{u.department}</dd>
              </div>
              <div>
                <dt className="text-[#5E5E61]">Designation</dt>
                <dd className="font-medium text-[#101410] mt-0.5">{u.designation}</dd>
              </div>
              <div>
                <dt className="text-[#5E5E61]">Joined</dt>
                <dd className="font-medium text-[#101410] mt-0.5 tabular-nums">
                  {formatDate(u.joiningDate)}
                </dd>
              </div>
              <div>
                <dt className="text-[#5E5E61]">Manager</dt>
                <dd className="font-medium text-[#101410] mt-0.5">{u.reportingManager}</dd>
              </div>
            </dl>
          </div>
        )}
        emptyState={
          <EmptyState
            title="No users found"
            description="Adjust your department or role filters, or add a new team member."
          />
        }
      />

      {/* Add / Edit User Modal */}
      <FormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingUser ? 'Edit User Account' : 'Add New User'}
        subtitle="Assign organizational details and portal access role."
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-1" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <TextField
              fullWidth
              size="small"
              label="Full Name"
              {...register('name')}
              error={Boolean(errors.name)}
              helperText={errors.name?.message}
            />
            <TextField
              fullWidth
              size="small"
              label="Employee ID"
              {...register('employeeId')}
              error={Boolean(errors.employeeId)}
              helperText={errors.employeeId?.message}
            />
          </div>

          <TextField
            fullWidth
            size="small"
            label="Work Email"
            {...register('email')}
            error={Boolean(errors.email)}
            helperText={errors.email?.message}
          />

          {!editingUser && <TextField fullWidth size="small" label="Temporary Password" type="password" {...register('password')} inputProps={{ minLength: 8 }} helperText="The user should change this password after first sign-in." />}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <TextField
              fullWidth
              size="small"
              label="Department"
              {...register('department')}
              error={Boolean(errors.department)}
              helperText={errors.department?.message}
            />
            <TextField
              fullWidth
              size="small"
              label="Designation"
              {...register('designation')}
              error={Boolean(errors.designation)}
              helperText={errors.designation?.message}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <TextField
              fullWidth
              size="small"
              label="Reporting Manager"
              {...register('reportingManager')}
              error={Boolean(errors.reportingManager)}
              helperText={errors.reportingManager?.message}
            />
            <TextField
              select
              fullWidth
              size="small"
              label="Assigned Role"
              defaultValue={editingUser?.role || 'employee'}
              {...register('role')}
            >
              {(['employee', 'hr_admin', 'super_admin'] as UserRole[]).map((r) => (
                <MenuItem key={r} value={r}>
                  {formatRoleLabel(r)}
                </MenuItem>
              ))}
            </TextField>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
            <Button
              variant="outlined"
              onClick={() => setFormOpen(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button type="submit" variant="contained" className="w-full sm:w-auto">
              {editingUser ? 'Save User' : 'Create User'}
            </Button>
          </div>
        </form>
      </FormDialog>

      <ConfirmationDialog
        open={Boolean(statusTarget)}
        title={
          statusTarget?.status === 'Active' ? 'Deactivate user account?' : 'Reactivate user account?'
        }
        description={
          statusTarget?.status === 'Active'
            ? `${statusTarget.name} will lose access to the HR Policy Assistant until reactivated.`
            : `${statusTarget?.name} will immediately regain access under their assigned role.`
        }
        confirmLabel={statusTarget?.status === 'Active' ? 'Deactivate' : 'Reactivate'}
        tone={statusTarget?.status === 'Active' ? 'danger' : 'primary'}
        onConfirm={() => {
          if (statusTarget) {
            toggleUserStatus(statusTarget.id);
            setStatusTarget(null);
          }
        }}
        onCancel={() => setStatusTarget(null)}
      />
    </div>
  );
};
