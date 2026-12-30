import React, { useState } from 'react';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { UsersRound } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { useApp } from '../../contexts/AppContext';

export const AdminTeamsPage: React.FC = () => {
  const { teams, createTeam, currentRole } = useApp();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const canManage = currentRole === 'hr_admin' || currentRole === 'super_admin';

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const created = await createTeam({ name, slug, description });
    if (created) { setName(''); setSlug(''); setDescription(''); }
  };

  return <div className="space-y-6">
    <PageHeader title="Teams" subtitle="Organize users into teams and control team membership." breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Teams' }]} />
    {canManage && <form onSubmit={submit} className="bg-white border border-[#E3E9DD] rounded-[14px] p-5 grid grid-cols-1 md:grid-cols-[1fr_1fr_2fr_auto] gap-3 items-end">
      <TextField label="Team name" value={name} onChange={(event) => setName(event.target.value)} required size="small" />
      <TextField label="Slug" value={slug} onChange={(event) => setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))} required size="small" />
      <TextField label="Description" value={description} onChange={(event) => setDescription(event.target.value)} size="small" />
      <Button type="submit" variant="contained">Create team</Button>
    </form>}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {teams.map((team) => <article key={team.id} className="bg-white border border-[#E3E9DD] rounded-[14px] p-5">
        <div className="flex items-start justify-between gap-3"><div><h2 className="font-display font-bold text-heading-md text-[#101410]">{team.name}</h2><p className="text-xs text-[#5E5E61] mt-1">{team.slug}</p></div><UsersRound className="w-5 h-5 text-[#08482D]" /></div>
        <p className="text-sm text-[#5E5E61] mt-4">{team.description || 'No description provided.'}</p>
        <p className="text-xs font-semibold text-[#08482D] mt-4">{team.memberCount} members</p>
      </article>)}
      {!teams.length && <div className="md:col-span-2 lg:col-span-3 bg-white border border-[#E3E9DD] rounded-[14px] p-8 text-center text-sm text-[#5E5E61]">No teams have been created yet.</div>}
    </div>
  </div>;
};
