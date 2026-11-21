import React, { useState } from 'react';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Slider from '@mui/material/Slider';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import { ChevronDown, ChevronUp, Lock, Save, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { useApp } from '../../contexts/AppContext';
import { AIConfigurationSettings } from '../../types';

export const AdminAIConfigurationPage: React.FC = () => {
  const { currentRole, aiConfig, updateAIConfig } = useApp();
  const [draft, setDraft] = useState<AIConfigurationSettings>(aiConfig);
  const [openSections, setOpenSections] = useState<{
    models: boolean;
    retrieval: boolean;
    guardrails: boolean;
  }>({
    models: true,
    retrieval: true,
    guardrails: false,
  });

  const canEdit = currentRole === 'super_admin' || aiConfig.allowHrAdminEdit;

  const toggleSection = (key: 'models' | 'retrieval' | 'guardrails') => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    updateAIConfig(draft);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Configuration"
        subtitle="Configure simulated RAG retrieval parameters, model routing, and policy citation guardrails."
        breadcrumbs={[
          { label: 'Admin', to: '/admin/dashboard' },
          { label: 'AI Configuration' },
        ]}
      />

      {!canEdit ? (
        <div className="rounded-[12px] bg-[#FDF4E3] border border-[#F2DFB5] px-4 py-3 flex items-start sm:items-center gap-2.5 text-[13.5px] text-[#8F6214]">
          <Lock className="w-4 h-4 shrink-0 text-[#C58A24] mt-0.5 sm:mt-0" />
          <span>
            <strong>Controls locked for HR Admin:</strong> Switch to <strong>Super Admin</strong> in
            the top bar to modify retrieval thresholds or authorize HR Admin edits.
          </span>
        </div>
      ) : (
        <div className="rounded-[12px] bg-[#EAF2DF] border border-[#CFE0B9] px-4 py-3 flex items-start sm:items-center gap-2.5 text-[13.5px] text-[#08482D]">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
          <span>
            <strong>Authorized Configuration Session:</strong> API keys remain masked server-side
            for future FastAPI integration.
          </span>
        </div>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* Left: Model & Provider Settings */}
        <section className="lg:col-span-6 min-w-0 bg-white border border-[#E3E9DD] rounded-[16px] overflow-hidden">
          <button
            type="button"
            onClick={() => toggleSection('models')}
            aria-expanded={openSections.models}
            className="w-full lg:pointer-events-none px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-2 text-left border-b border-[#EFF3EB] lg:border-b-0"
          >
            <h2 className="font-display font-bold text-heading-md text-[#101410]">
              Models &amp; Provider Routing
            </h2>
            <span className="lg:hidden text-[#08482D]">
              {openSections.models ? (
                <ChevronUp className="w-5 h-5" />
              ) : (
                <ChevronDown className="w-5 h-5" />
              )}
            </span>
          </button>

          <div
            className={`${
              openSections.models ? 'block' : 'hidden'
            } lg:block px-4 sm:px-6 pb-5 sm:pb-6 pt-4 lg:pt-0 space-y-4`}
          >
            <TextField
              select
              fullWidth
              size="small"
              label="LLM Provider"
              disabled={!canEdit}
              value={draft.llmProvider}
              onChange={(e) => setDraft({ ...draft, llmProvider: e.target.value })}
            >
              <MenuItem value="Enterprise Gateway (Configured via FastAPI)">
                Enterprise Gateway (Configured via FastAPI)
              </MenuItem>
              <MenuItem value="Private VPC Inference Cluster">Private VPC Inference Cluster</MenuItem>
              <MenuItem value="Managed Cloud LLM Router">Managed Cloud LLM Router</MenuItem>
            </TextField>

            <TextField
              select
              fullWidth
              size="small"
              label="Model Selection"
              disabled={!canEdit}
              value={draft.modelName}
              onChange={(e) => setDraft({ ...draft, modelName: e.target.value })}
            >
              <MenuItem value="hrclause-policy-llm-2.5">hrclause-policy-llm-2.5 (Balanced)</MenuItem>
              <MenuItem value="hrclause-policy-llm-pro">hrclause-policy-llm-pro (High Precision)</MenuItem>
              <MenuItem value="hrclause-policy-llm-fast">hrclause-policy-llm-fast (Low Latency)</MenuItem>
            </TextField>

            <TextField
              select
              fullWidth
              size="small"
              label="Embedding Model"
              disabled={!canEdit}
              value={draft.embeddingModel}
              onChange={(e) => setDraft({ ...draft, embeddingModel: e.target.value })}
            >
              <MenuItem value="text-embedding-enterprise-v4">
                text-embedding-enterprise-v4 (Multilingual)
              </MenuItem>
              <MenuItem value="bge-m3-multilingual-hr">bge-m3-multilingual-hr</MenuItem>
            </TextField>

            <TextField
              select
              fullWidth
              size="small"
              label="Reranking Model"
              disabled={!canEdit}
              value={draft.rerankingModel}
              onChange={(e) => setDraft({ ...draft, rerankingModel: e.target.value })}
            >
              <MenuItem value="cross-encoder-hr-rerank-v2">cross-encoder-hr-rerank-v2</MenuItem>
              <MenuItem value="bge-reranker-large-v2">bge-reranker-large-v2</MenuItem>
            </TextField>

            <TextField
              fullWidth
              size="small"
              label="Gateway API Credential (Managed Server-Side)"
              value={draft.apiKeyPlaceholder}
              disabled
              helperText="Keys are never stored in browser state; managed via backend environment secrets."
            />
          </div>
        </section>

        {/* Right: Retrieval & Guardrails */}
        <div className="lg:col-span-6 min-w-0 space-y-5">
          {/* Retrieval Parameters */}
          <section className="bg-white border border-[#E3E9DD] rounded-[16px] overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('retrieval')}
              aria-expanded={openSections.retrieval}
              className="w-full lg:pointer-events-none px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-2 text-left border-b border-[#EFF3EB] lg:border-b-0"
            >
              <h2 className="font-display font-bold text-heading-md text-[#101410]">
                Retrieval Parameters
              </h2>
              <span className="lg:hidden text-[#08482D]">
                {openSections.retrieval ? (
                  <ChevronUp className="w-5 h-5" />
                ) : (
                  <ChevronDown className="w-5 h-5" />
                )}
              </span>
            </button>

            <div
              className={`${
                openSections.retrieval ? 'block' : 'hidden'
              } lg:block px-4 sm:px-6 pb-5 sm:pb-6 pt-4 lg:pt-0 space-y-4`}
            >
              <div>
                <div className="flex justify-between text-[13px] font-medium mb-1">
                  <span>Top-K Retrieved Chunks</span>
                  <span className="tabular-nums text-[#08482D] font-semibold">{draft.topK}</span>
                </div>
                <Slider
                  disabled={!canEdit}
                  min={2}
                  max={12}
                  step={1}
                  value={draft.topK}
                  aria-label="Top-K Retrieved Chunks"
                  onChange={(_, val) => setDraft({ ...draft, topK: val as number })}
                  sx={{ color: '#08482D' }}
                />
              </div>

              <div>
                <div className="flex justify-between text-[13px] font-medium mb-1">
                  <span>Similarity Threshold</span>
                  <span className="tabular-nums text-[#08482D] font-semibold">
                    {draft.similarityThreshold.toFixed(2)}
                  </span>
                </div>
                <Slider
                  disabled={!canEdit}
                  min={0.5}
                  max={0.95}
                  step={0.01}
                  value={draft.similarityThreshold}
                  aria-label="Similarity Threshold"
                  onChange={(_, val) => setDraft({ ...draft, similarityThreshold: val as number })}
                  sx={{ color: '#08482D' }}
                />
              </div>

              <div>
                <div className="flex justify-between text-[13px] font-medium mb-1">
                  <span>Temperature</span>
                  <span className="tabular-nums text-[#08482D] font-semibold">
                    {draft.temperature.toFixed(2)}
                  </span>
                </div>
                <Slider
                  disabled={!canEdit}
                  min={0}
                  max={1}
                  step={0.05}
                  value={draft.temperature}
                  aria-label="Temperature"
                  onChange={(_, val) => setDraft({ ...draft, temperature: val as number })}
                  sx={{ color: '#08482D' }}
                />
              </div>

              <TextField
                fullWidth
                size="small"
                type="number"
                label="Maximum Context Length (Tokens)"
                disabled={!canEdit}
                value={draft.maxContextLength}
                onChange={(e) =>
                  setDraft({ ...draft, maxContextLength: Number(e.target.value) || 4096 })
                }
              />
            </div>
          </section>

          {/* Guardrails & Governance */}
          <section className="bg-white border border-[#E3E9DD] rounded-[16px] overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('guardrails')}
              aria-expanded={openSections.guardrails}
              className="w-full lg:pointer-events-none px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-2 text-left border-b border-[#EFF3EB] lg:border-b-0"
            >
              <h2 className="font-display font-bold text-heading-md text-[#101410]">
                Citation &amp; Privacy Guardrails
              </h2>
              <span className="lg:hidden text-[#08482D]">
                {openSections.guardrails ? (
                  <ChevronUp className="w-5 h-5" />
                ) : (
                  <ChevronDown className="w-5 h-5" />
                )}
              </span>
            </button>

            <div
              className={`${
                openSections.guardrails ? 'block' : 'hidden'
              } lg:block px-4 sm:px-6 pb-5 sm:pb-6 pt-3 lg:pt-0 space-y-2`}
            >
              {[
                {
                  key: 'strictCitationMode' as const,
                  label: 'Strict Citation Mode',
                  desc: 'Require every policy answer to reference an approved document chunk.',
                },
                {
                  key: 'blockUnpublishedDocs' as const,
                  label: 'Block Unpublished Drafts',
                  desc: 'Never index Draft, Processing, Pending Approval, or Rejected files.',
                },
                {
                  key: 'piiRedaction' as const,
                  label: 'Employee PII Redaction',
                  desc: 'Mask personal identifiers before logging analytics.',
                },
                {
                  key: 'fallbackToTicket' as const,
                  label: 'Prompt HR Ticket Fallback',
                  desc: 'Offer 1-click ticket escalation when similarity falls below threshold.',
                },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-3 py-1.5"
                >
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold text-[#101410]">{item.label}</p>
                    <p className="text-[12px] text-[#5E5E61]">{item.desc}</p>
                  </div>
                  <Switch
                    size="small"
                    disabled={!canEdit}
                    checked={draft[item.key]}
                    onChange={(e) => setDraft({ ...draft, [item.key]: e.target.checked })}
                    slotProps={{ input: { 'aria-label': item.label } }}
                  />
                </div>
              ))}

              {currentRole === 'super_admin' && (
                <div className="flex items-center justify-between gap-3 pt-2.5 mt-2 border-t border-[#EFF3EB]">
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold text-[#08482D]">
                      Authorize HR Admins to edit AI settings
                    </p>
                    <p className="text-[12px] text-[#5E5E61]">
                      Delegate configuration permissions to HR Policy Managers.
                    </p>
                  </div>
                  <Switch
                    size="small"
                    checked={draft.allowHrAdminEdit}
                    onChange={(e) => setDraft({ ...draft, allowHrAdminEdit: e.target.checked })}
                    slotProps={{
                      input: { 'aria-label': 'Authorize HR Admins to edit AI settings' },
                    }}
                  />
                </div>
              )}
            </div>
          </section>

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="contained"
              disabled={!canEdit}
              startIcon={<Save className="w-4 h-4" />}
              className="w-full sm:w-auto"
            >
              Save AI Configuration
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};
