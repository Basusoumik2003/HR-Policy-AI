import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  LifeBuoy,
  Megaphone,
  MessageSquareText,
  Send,
  Sparkles,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LanguageSwitcher } from '../../components/common/LanguageSwitcher';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useApp } from '../../contexts/AppContext';
import { FAQ_ITEMS, HR_ANNOUNCEMENTS, SUGGESTED_QUESTIONS } from '../../mocks/chat.mock';
import { formatRelativeTime } from '../../utils/formatters';

export const EmployeeDashboard: React.FC = () => {
  const { currentUser, language, setLanguage, conversations, tickets } = useApp();
  const [question, setQuestion] = useState('');
  const navigate = useNavigate();

  const firstName = currentUser.name.split(' ')[0];
  const myTickets = tickets.filter((t) => t.employeeId === currentUser.employeeId);
  const openTickets = myTickets.filter((t) => t.status === 'Open' || t.status === 'In Progress');
  const resolvedTickets = myTickets.filter((t) => t.status === 'Resolved' || t.status === 'Closed');

  const askAssistant = (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    navigate('/employee/assistant', { state: { initialPrompt: trimmed } });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    askAssistant(question);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Hero AI Search Card */}
      <section className="bg-white border border-[#E3E9DD] rounded-[14px] p-5 sm:p-6 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF2DF] text-[#08482D] text-xs font-medium mb-2.5">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              AI HR Policy Assistant
            </span>
            <h1 className="font-display font-bold text-heading-display text-[#101410] break-anywhere">
              Good morning, {firstName}!
            </h1>
            <p className="text-sm text-[#5E5E61] mt-1 leading-relaxed">
              How can we help you with your workplace policies today?
            </p>
          </div>
          <div className="self-start sm:self-center shrink-0">
            <LanguageSwitcher value={language} onChange={setLanguage} />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="relative">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 p-1.5 rounded-[14px] bg-[#F5F8EF] border border-[#CFD9C6] focus-within:border-[#08482D] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#08482D]/10 transition-all duration-150">
            <input
              type="text"
              aria-label="Ask a question about company HR policies"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask anything about company HR policies..."
              className="w-full sm:flex-1 min-w-0 min-h-[42px] bg-transparent px-3 py-1.5 text-sm text-[#101410] placeholder:text-[#6F7570] focus:outline-none"
            />
            <button
              type="submit"
              className="w-full sm:w-auto min-h-[42px] px-5 rounded-full bg-[#08482D] hover:bg-[#0A5B39] active:scale-[0.985] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-all duration-150 shrink-0"
            >
              <span>Ask Assistant</span>
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="mt-4">
          <p className="text-[12px] font-medium text-[#5E5E61] mb-2">Suggested questions</p>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0 -mx-1 px-1">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => askAssistant(q)}
                className="px-3.5 py-1.5 rounded-full bg-[#F5F8EF] hover:bg-[#EAF2DF] hover:border-[#CFD9C6] border border-[#E3E9DD] text-[13px] font-medium text-[#101410] hover:text-[#08482D] transition-colors duration-150 text-left whitespace-nowrap shrink-0 sm:whitespace-normal"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* KPI Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Conversations"
          value={conversations.length}
          helper="Saved across all languages"
          icon={<MessageSquareText className="w-5 h-5" />}
          accent="primary"
          onClick={() => navigate('/employee/history')}
        />
        <StatCard
          label="Open HR Tickets"
          value={openTickets.length}
          helper="Active with People Ops"
          icon={<LifeBuoy className="w-5 h-5" />}
          accent="warning"
          onClick={() => navigate('/employee/tickets')}
        />
        <StatCard
          label="Resolved Tickets"
          value={resolvedTickets.length}
          helper="Completed inquiries"
          icon={<CheckCircle2 className="w-5 h-5" />}
          accent="success"
          onClick={() => navigate('/employee/tickets')}
        />
        <StatCard
          label="Recent Activity"
          value={conversations[0] ? formatRelativeTime(conversations[0].updatedAt) : 'Today'}
          helper="Last policy lookup"
          icon={<Activity className="w-5 h-5" />}
          accent="primary"
          onClick={() => navigate('/employee/assistant')}
        />
      </section>

      {/* Main Two-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Recent Conversations & My Recent Tickets */}
        <div className="lg:col-span-7 space-y-6 min-w-0">
          <section className="bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="font-display font-bold text-heading-md text-[#101410]">
                Recent Conversations
              </h2>
              <button
                type="button"
                onClick={() => navigate('/employee/history')}
                className="text-[13px] font-semibold text-[#08482D] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-[#EDF1E9]">
              {conversations.slice(0, 4).map((conv) => {
                const lastMsg = conv.messages[conv.messages.length - 1];
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() =>
                      navigate('/employee/assistant', { state: { conversationId: conv.id } })
                    }
                    className="w-full text-left py-3 first:pt-0 last:pb-0 hover:bg-[#F2F6EC] px-2 -mx-2 rounded-[10px] transition-colors duration-150 flex flex-col sm:flex-row sm:items-start justify-between gap-1.5 sm:gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] font-semibold text-[#101410] truncate">
                        {conv.title}
                      </p>
                      <p className="text-[13px] text-[#5E5E61] truncate mt-0.5">
                        {lastMsg?.content}
                      </p>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end gap-2 sm:gap-0.5 shrink-0">
                      <span className="text-[11.5px] font-medium text-[#08482D]">
                        {conv.language}
                      </span>
                      <span className="text-[11.5px] text-[#5E5E61] tabular-nums">
                        {formatRelativeTime(conv.updatedAt)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="font-display font-bold text-heading-md text-[#101410]">
                My Recent Tickets
              </h2>
              <button
                type="button"
                onClick={() => navigate('/employee/tickets')}
                className="text-[13px] font-semibold text-[#08482D] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                Manage tickets <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-[#EDF1E9]">
              {myTickets.slice(0, 3).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => navigate('/employee/tickets', { state: { ticketId: t.id } })}
                  className="w-full text-left py-3 first:pt-0 last:pb-0 hover:bg-[#F2F6EC] px-2 -mx-2 rounded-[10px] transition-colors duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[12px] font-semibold text-[#08482D] tabular-nums">
                        {t.id}
                      </span>
                      <span className="text-[12px] text-[#5E5E61]">· {t.category}</span>
                    </div>
                    <p className="text-[14px] font-medium text-[#101410] truncate mt-0.5">
                      {t.subject}
                    </p>
                  </div>
                  <div className="shrink-0 self-start sm:self-center">
                    <StatusBadge status={t.status} />
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right: FAQs & HR Announcements */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5">
            <h2 className="font-display font-bold text-heading-md text-[#101410] mb-3.5">
              Frequently Asked Questions
            </h2>
            <div className="space-y-2">
              {FAQ_ITEMS.map((faq) => (
                <button
                  key={faq.question}
                  type="button"
                  onClick={() => askAssistant(faq.prompt)}
                  className="w-full text-left p-3 rounded-[12px] bg-[#FAFBF7] hover:bg-[#EDF3E4] hover:border-[#CFD9C6] border border-[#E3E9DD] transition-colors duration-150 flex items-center justify-between gap-2 group"
                >
                  <div>
                    <p className="text-[13px] font-medium text-[#101410] group-hover:text-[#08482D]">
                      {faq.question}
                    </p>
                    <p className="text-xs text-[#6F7570] mt-0.5">{faq.category}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#6F7570] group-hover:text-[#08482D] group-hover:translate-x-0.5 transition-all duration-150 shrink-0" />
                </button>
              ))}
            </div>
          </section>

          <section className="bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5">
            <div className="flex items-center gap-2 mb-3.5">
              <Megaphone className="w-4 h-4 text-[#08482D]" />
              <h2 className="font-display font-bold text-heading-md text-[#101410]">
                HR Announcements
              </h2>
            </div>
            <div className="space-y-3">
              {HR_ANNOUNCEMENTS.map((ann) => (
                <div
                  key={ann.id}
                  className="pb-3 border-b border-[#EDF1E9] last:border-b-0 last:pb-0"
                >
                  <div className="flex items-center justify-between gap-2 text-[11.5px] text-[#5E5E61]">
                    <span className="font-medium text-[#08482D]">{ann.category}</span>
                    <span className="tabular-nums">{ann.date}</span>
                  </div>
                  <p className="text-[14px] font-semibold text-[#101410] mt-1">{ann.title}</p>
                  <p className="text-[13px] text-[#5E5E61] mt-1 leading-relaxed">{ann.summary}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
};
