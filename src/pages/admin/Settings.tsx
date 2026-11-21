import React, { useState } from 'react';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import { ArrowRight, RotateCcw, Save, SlidersHorizontal } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';
import { PageHeader } from '../../components/common/PageHeader';
import { useApp } from '../../contexts/AppContext';

export const AdminSettingsPage: React.FC = () => {
  const { pushToast, resetDemoData } = useApp();
  const navigate = useNavigate();

  const [companyName, setCompanyName] = useState('HR Clause');
  const [supportEmail, setSupportEmail] = useState('people-ops@hrclause.io');
  const [slaHours, setSlaHours] = useState('4');
  const [autoEscalation, setAutoEscalation] = useState(true);
  const [multilingualEnabled, setMultilingualEnabled] = useState(true);
  const [resetOpen, setResetOpen] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    pushToast('Workspace settings saved', 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Portal Settings"
        subtitle="Configure company branding, SLA defaults, language support, and local demo persistence."
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Settings' }]}
        actions={
          <Button
            variant="outlined"
            startIcon={<SlidersHorizontal className="w-4 h-4" />}
            endIcon={<ArrowRight className="w-4 h-4" />}
            onClick={() => navigate('/admin/ai-config')}
            className="w-full sm:w-auto"
          >
            AI Configuration
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        <form
          onSubmit={handleSave}
          className="lg:col-span-8 min-w-0 bg-white border border-[#E3E9DD] rounded-[16px] p-4 sm:p-6 space-y-4"
        >
          <h2 className="font-display font-bold text-heading-md text-[#101410]">
            Organization &amp; Support Defaults
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              fullWidth
              size="small"
              label="Company Display Name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />
            <TextField
              fullWidth
              size="small"
              label="People Ops Desk Email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
            />
          </div>

          <TextField
            fullWidth
            size="small"
            type="number"
            label="Default Ticket First-Response SLA (Hours)"
            value={slaHours}
            onChange={(e) => setSlaHours(e.target.value)}
          />

          <div className="pt-2 border-t border-[#EFF3EB] space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-[#101410]">
                  Multilingual Assistant (English, Hindi, Kannada)
                </p>
                <p className="text-[12.5px] text-[#5E5E61]">
                  Allow employees to switch policy answer languages in real time.
                </p>
              </div>
              <Switch
                size="small"
                checked={multilingualEnabled}
                onChange={(e) => setMultilingualEnabled(e.target.checked)}
                slotProps={{ input: { 'aria-label': 'Enable multilingual assistant' } }}
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-[#101410]">
                  Auto-flag Negative Feedback
                </p>
                <p className="text-[12.5px] text-[#5E5E61]">
                  Automatically push Not Helpful ratings into the Feedback &amp; Escalations queue.
                </p>
              </div>
              <Switch
                size="small"
                checked={autoEscalation}
                onChange={(e) => setAutoEscalation(e.target.checked)}
                slotProps={{ input: { 'aria-label': 'Auto-flag negative feedback' } }}
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              variant="contained"
              startIcon={<Save className="w-4 h-4" />}
              className="w-full sm:w-auto"
            >
              Save Settings
            </Button>
          </div>
        </form>

        <aside className="lg:col-span-4 min-w-0 space-y-4">
          <div className="bg-white border border-[#E3E9DD] rounded-[16px] p-4 sm:p-5">
            <h2 className="font-display font-bold text-heading-sm text-[#101410]">
              FastAPI Integration Readiness
            </h2>
            <p className="text-[13px] text-[#5E5E61] mt-1.5 leading-relaxed break-anywhere">
              All domain reads and writes flow through typed service modules under{' '}
              <code>src/services/</code>. Replace localStorage calls with FastAPI REST endpoints
              without changing page components.
            </p>
          </div>

          <div className="bg-white border border-[#F3C7C7] rounded-[16px] p-4 sm:p-5">
            <h2 className="font-display font-bold text-heading-sm text-[#101410]">
              Reset Local Demo State
            </h2>
            <p className="text-[13px] text-[#5E5E61] mt-1 mb-4">
              Restore all policies, conversations, tickets, users, and permissions to their initial
              illustrative demo state.
            </p>
            <Button
              variant="outlined"
              fullWidth
              startIcon={<RotateCcw className="w-4 h-4" />}
              onClick={() => setResetOpen(true)}
              sx={{
                borderColor: '#F3C7C7',
                color: '#C74646',
                '&:hover': { borderColor: '#C74646', backgroundColor: '#FCEAEA' },
              }}
            >
              Reset Demo Data
            </Button>
          </div>
        </aside>
      </div>

      <ConfirmationDialog
        open={resetOpen}
        title="Reset all demo data?"
        description="Any uploaded mock documents, chats, or tickets stored in localStorage will be reset to defaults."
        confirmLabel="Reset Everything"
        tone="danger"
        onConfirm={resetDemoData}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
};
