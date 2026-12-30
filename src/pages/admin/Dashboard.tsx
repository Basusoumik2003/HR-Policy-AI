import React from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CheckSquare,
  FileStack,
  LifeBuoy,
  MessagesSquare,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useApp } from '../../contexts/AppContext';
import { analyticsService } from '../../services/analytics.service';
import { formatDate, formatRelativeTime } from '../../utils/formatters';

export const AdminDashboard: React.FC = () => {
  const { users, documents, queries, tickets, auditLogs } = useApp();
  const navigate = useNavigate();

  const pendingApprovals = documents.filter((d) => d.status === 'PENDING_APPROVAL');
  const openTickets = tickets.filter(
    (t) => t.status === 'Open' || t.status === 'In Progress'
  );
  const unansweredQueries = queries.filter((q) => q.status === 'Unanswered');

  const charts = analyticsService.getDashboardCharts(documents);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <PageHeader
        title="Welcome back, Admin"
        subtitle="Here's what's happening across your HR knowledge platform."
        breadcrumbs={[{ label: 'Admin' }, { label: 'Dashboard' }]}
      />

      {/* 6 Operational KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-4">
        <StatCard
          label="Total Employees"
          value={users.length}
          helper={`${users.filter((u) => u.status === 'Active').length} active`}
          icon={<Users className="w-5 h-5" />}
          accent="primary"
          onClick={() => navigate('/admin/users')}
        />
        <StatCard
          label="Total Documents"
          value={documents.length}
          helper={`${documents.filter((d) => d.status === 'PUBLISHED').length} published`}
          icon={<FileStack className="w-5 h-5" />}
          accent="success"
          onClick={() => navigate('/admin/documents')}
        />
        <StatCard
          label="Pending Approvals"
          value={pendingApprovals.length}
          helper="Awaiting HR review"
          icon={<CheckSquare className="w-5 h-5" />}
          accent="warning"
          onClick={() => navigate('/admin/approvals')}
        />
        <StatCard
          label="Total Questions"
          value={1334 + queries.length}
          helper="Last 30 days"
          icon={<MessagesSquare className="w-5 h-5" />}
          accent="primary"
          onClick={() => navigate('/admin/queries')}
        />
        <StatCard
          label="Open HR Tickets"
          value={openTickets.length}
          helper="Assigned across HR"
          icon={<LifeBuoy className="w-5 h-5" />}
          accent="warning"
          onClick={() => navigate('/admin/tickets')}
        />
        <StatCard
          label="Unanswered"
          value={unansweredQueries.length}
          helper="Needs policy coverage"
          icon={<AlertCircle className="w-5 h-5" />}
          accent="danger"
          onClick={() => navigate('/admin/feedback')}
        />
      </section>

      {/* Row 1 Charts: Daily Volume + Questions by Category */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 min-w-0 bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5">
          <div className="mb-4">
            <h2 className="font-display font-bold text-heading-sm text-[#101410]">
              Daily Employee Question Volume
            </h2>
            <p className="text-[12.5px] sm:text-[13px] text-[#5E5E61]">
              Total policy questions asked vs. resolved directly with citations
            </p>
          </div>
          <div className="h-[230px] sm:h-[250px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={charts.dailyQuestions}
                margin={{ top: 6, right: 8, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="greenFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#08482D" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#08482D" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECF0E7" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fill: '#5E5E61', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis tick={{ fill: '#5E5E61', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E3E9DD',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11.5, paddingTop: 6 }} />
                <Area
                  type="monotone"
                  dataKey="questions"
                  name="Total Questions"
                  stroke="#08482D"
                  strokeWidth={2.2}
                  fill="url(#greenFill)"
                />
                <Area
                  type="monotone"
                  dataKey="resolvedByAI"
                  name="Cited by AI"
                  stroke="#238653"
                  strokeWidth={2}
                  fill="none"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-5 min-w-0 bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5">
          <div className="mb-4">
            <h2 className="font-display font-bold text-heading-sm text-[#101410]">
              Questions by HR Category
            </h2>
            <p className="text-[12.5px] sm:text-[13px] text-[#5E5E61]">
              Most searched policy domains this month
            </p>
          </div>
          <div className="h-[230px] sm:h-[250px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={charts.byCategory}
                margin={{ top: 6, right: 8, left: -18, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#ECF0E7" vertical={false} />
                <XAxis
                  dataKey="category"
                  tick={{ fill: '#5E5E61', fontSize: 10.5 }}
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={40}
                />
                <YAxis tick={{ fill: '#5E5E61', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E3E9DD',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" name="Questions" fill="#08482D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Row 2 Charts: Ticket Trends + AI Feedback + Document Processing Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
        <section className="md:col-span-2 lg:col-span-5 min-w-0 bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5">
          <div className="mb-4">
            <h2 className="font-display font-bold text-heading-sm text-[#101410]">
              Ticket Resolution Trends
            </h2>
            <p className="text-[12.5px] sm:text-[13px] text-[#5E5E61]">
              Weekly opened vs. resolved HR tickets
            </p>
          </div>
          <div className="h-[220px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={charts.ticketTrends}
                margin={{ top: 6, right: 8, left: -18, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#ECF0E7" vertical={false} />
                <XAxis
                  dataKey="week"
                  tick={{ fill: '#5E5E61', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis tick={{ fill: '#5E5E61', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E3E9DD',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11.5, paddingTop: 6 }} />
                <Line
                  type="monotone"
                  dataKey="opened"
                  name="Opened"
                  stroke="#C58A24"
                  strokeWidth={2.2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="resolved"
                  name="Resolved"
                  stroke="#08482D"
                  strokeWidth={2.2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-3 min-w-0 bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5">
          <div className="mb-3">
            <h2 className="font-display font-bold text-heading-sm text-[#101410]">
              AI Response Feedback
            </h2>
            <p className="text-[12.5px] sm:text-[13px] text-[#5E5E61]">Employee rating share (%)</p>
          </div>
          <div className="h-[220px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.feedbackSplit}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={44}
                  outerRadius={68}
                  paddingAngle={3}
                >
                  {charts.feedbackSplit.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E3E9DD',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-4 min-w-0 bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5">
          <div className="mb-4">
            <h2 className="font-display font-bold text-heading-sm text-[#101410]">
              Document Status Breakdown
            </h2>
            <p className="text-[12.5px] sm:text-[13px] text-[#5E5E61]">
              Live Knowledge Base pipeline distribution
            </p>
          </div>
          <div className="h-[220px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={charts.docStatusCounts}
                layout="vertical"
                margin={{ top: 4, right: 12, left: 0, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#ECF0E7" horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fill: '#5E5E61', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="status"
                  tick={{ fill: '#101410', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={72}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E3E9DD',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" name="Documents" fill="#238653" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Operational Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Pending Document Approvals */}
        <section className="min-w-0 bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="font-display font-bold text-heading-sm text-[#101410]">
              Pending Document Approvals
            </h2>
            <button
              type="button"
              onClick={() => navigate('/admin/approvals')}
              className="text-[13px] font-semibold text-[#08482D] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              Review queue <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {pendingApprovals.length === 0 ? (
            <p className="text-[13.5px] text-[#5E5E61] py-4">
              All submitted policies have been reviewed.
            </p>
          ) : (
            <div className="divide-y divide-[#EDF1E9]">
              {pendingApprovals.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => navigate('/admin/approvals', { state: { docId: doc.id } })}
                  className="w-full text-left py-3 first:pt-0 last:pb-0 hover:bg-[#F2F6EC] px-2 -mx-2 rounded-[10px] flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors duration-150"
                >
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-[#101410] break-anywhere sm:truncate">
                      {doc.name}
                    </p>
                    <p className="text-[12px] text-[#5E5E61] mt-0.5">
                      v{doc.version} · Uploaded by {doc.uploadedBy} · Effective{' '}
                      {formatDate(doc.effectiveDate)}
                    </p>
                  </div>
                  <div className="shrink-0 self-start sm:self-center">
                    <StatusBadge status={doc.status} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Recent Employee Queries */}
        <section className="min-w-0 bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="font-display font-bold text-heading-sm text-[#101410]">
              Recent Employee Queries
            </h2>
            <button
              type="button"
              onClick={() => navigate('/admin/queries')}
              className="text-[13px] font-semibold text-[#08482D] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#EDF1E9]">
            {queries.slice(0, 4).map((q) => (
              <div
                key={q.id}
                className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-[13.5px] font-medium text-[#101410] break-anywhere sm:truncate">
                    {q.question}
                  </p>
                  <p className="text-[12px] text-[#5E5E61] mt-0.5">
                    {q.employeeName} · {q.language} · {formatRelativeTime(q.date)}
                  </p>
                </div>
                <div className="shrink-0 self-start">
                  <StatusBadge status={q.status} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent HR Tickets */}
        <section className="min-w-0 bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="font-display font-bold text-heading-sm text-[#101410]">
              Recent HR Tickets
            </h2>
            <button
              type="button"
              onClick={() => navigate('/admin/tickets')}
              className="text-[13px] font-semibold text-[#08482D] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              Manage tickets <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#EDF1E9]">
            {tickets.slice(0, 4).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => navigate('/admin/tickets', { state: { ticketId: t.id } })}
                className="w-full text-left py-3 first:pt-0 last:pb-0 hover:bg-[#F2F6EC] px-2 -mx-2 rounded-[10px] flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors duration-150"
              >
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold text-[#101410] break-anywhere sm:truncate">
                    <span className="text-[#08482D] tabular-nums mr-1.5">{t.id}</span>
                    {t.subject}
                  </p>
                  <p className="text-[12px] text-[#5E5E61] mt-0.5">
                    {t.employeeName} · Assigned to {t.assignedTo}
                  </p>
                </div>
                <div className="shrink-0 self-start sm:self-center">
                  <StatusBadge status={t.priority} />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Recent Administrative Activity */}
        <section className="min-w-0 bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="font-display font-bold text-heading-sm text-[#101410]">
              Recent Administrative Activity
            </h2>
            <button
              type="button"
              onClick={() => navigate('/admin/audit-logs')}
              className="text-[13px] font-semibold text-[#08482D] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              Audit logs <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#EDF1E9]">
            {auditLogs.slice(0, 4).map((log) => (
              <div
                key={log.id}
                className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-1.5 sm:gap-3"
              >
                <div className="min-w-0">
                  <p className="text-[13.5px] font-medium text-[#101410] break-anywhere">
                    <strong>{log.user}</strong> · {log.action}
                  </p>
                  <p className="text-[12px] text-[#5E5E61] break-anywhere sm:truncate mt-0.5">
                    {log.description}
                  </p>
                </div>
                <span className="text-[11.5px] text-[#5E5E61] tabular-nums shrink-0">
                  {formatRelativeTime(log.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </motion.div>
  );
};
