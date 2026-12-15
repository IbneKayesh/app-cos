import { useEffect, useState } from 'react';
import { useAlert } from '@/context/AlertContext.jsx';
import { Link } from 'react-router-dom';
import { api } from '@/api/client.js';
import { formatDate, formatMoney, statusClass } from '@/lib/format.js';
import StatCard from '@/components/StatCard.jsx';
import { formatNumber } from '@/components/chartUtils.js';
import { IconChart, IconCheck, IconMoney, IconUsers } from '@/icons/index.jsx';

export default function Dashboard() {
  const { danger, hide } = useAlert();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .post('/dashboard/summary')
      .then((payload) => setSummary(payload.data))
      .catch((loadError) => setError(loadError.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (error) danger(error);
    else hide();
  }, [error, danger, hide]);

  if (loading) return <div className="card empty-state">Loading dashboard...</div>;
  if (error) return null;
  if (!summary) return null;

  return (
    <section className="page">
      <div className="page-head">
        <div>
          <h2>Overview</h2>
          <p>Live position of the society</p>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard
          label="Members"
          value={summary.members.total}
          icon={<IconUsers />}
          tone="primary"
          hint={`${summary.members.active} active`}
          formatValue={formatNumber}
        />
        <StatCard
          label="Savings Accounts"
          value={summary.savings.total}
          icon={<IconMoney />}
          tone="info"
          hint={`${formatMoney(summary.savings.opening_deposits)} opening deposits`}
          formatValue={formatNumber}
        />
        <StatCard
          label="DPS Accounts"
          value={summary.dps.total}
          icon={<IconChart />}
          tone="warning"
          hint={`${formatMoney(summary.dps.expected_maturity)} expected maturity`}
          formatValue={formatNumber}
        />
        <StatCard
          label="DPS Collected"
          value={formatMoney(summary.schedules.collected)}
          icon={<IconCheck />}
          tone="success"
          hint={`of ${formatMoney(summary.schedules.expected)} due`}
        />
        <StatCard
          label="FDR Accounts"
          value={summary.fdr.total}
          icon={<IconChart />}
          tone="info"
          hint={`${formatMoney(summary.fdr.principal)} principal`}
          formatValue={formatNumber}
        />
        <StatCard
          label="Expenses This Month"
          value={formatMoney(summary.expenses.this_month_amount)}
          icon={<IconMoney />}
          tone="warning"
          hint={`${summary.expenses.this_month} voucher(s) this month`}
        />
      </div>

      <div className="split-grid">
        <div className="card">
          <div className="card-head">
            <h3>Recent members</h3>
            <Link to="/members" className="link-btn">
              View all
            </Link>
          </div>
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Member No</th>
                  <th>Name</th>
                  <th>Branch</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {summary.recentMembers.map((member) => (
                  <tr key={member.id}>
                    <td>{member.member_no}</td>
                    <td>{member.name_en}</td>
                    <td>{member.branch_name || '—'}</td>
                    <td>
                      <span className={statusClass(member.status)}>{member.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <h3>Latest journals</h3>
            <Link to="/journals" className="link-btn">
              View all
            </Link>
          </div>
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Journal</th>
                  <th>Date</th>
                  <th className="align-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {summary.recentJournals.length === 0 && (
                  <tr>
                    <td colSpan={3} className="empty">
                      No journal entries yet
                    </td>
                  </tr>
                )}
                {summary.recentJournals.map((journal) => (
                  <tr key={journal.id}>
                    <td>{journal.journal_no}</td>
                    <td>{formatDate(journal.journal_date)}</td>
                    <td className="align-right">{formatMoney(journal.total_debit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card insight-card">
        <div>
          <h3>Needs attention</h3>
          <p>
            <strong>{summary.schedules.overdue}</strong> DPS installment(s) are overdue.
          </p>
        </div>
        <Link className="btn btn-secondary btn-sm" to="/dps">
          Review DPS accounts
        </Link>
      </div>
    </section>
  );
}
