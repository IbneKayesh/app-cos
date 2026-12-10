import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import DataTable from '../components/DataTable.jsx';
import PageCard, { PageCardBody, PageCardHeader } from '../components/PageCard.jsx';
import { formatDate, formatMoney, statusClass } from '../lib/format.js';

const SAVINGS_COLUMNS = [
  { key: 'account_no', label: 'Account No' },
  { key: 'product_name', label: 'Product' },
  { key: 'opening_deposit', label: 'Opening Deposit', type: 'money', align: 'right' },
  { key: 'minimum_balance', label: 'Min. Balance', type: 'money', align: 'right' },
  { key: 'profit_rate', label: 'Profit Rate %' },
  { key: 'status', label: 'Status', badge: true },
];

const DPS_COLUMNS = [
  { key: 'account_no', label: 'Account No' },
  { key: 'product_name', label: 'Product' },
  { key: 'installment_amount', label: 'Installment', type: 'money', align: 'right' },
  { key: 'frequency', label: 'Frequency' },
  { key: 'maturity_date', label: 'Maturity', type: 'date' },
  { key: 'expected_maturity_amount', label: 'Expected Maturity', type: 'money', align: 'right' },
  { key: 'status', label: 'Status', badge: true },
];

const JOURNAL_COLUMNS = [
  { key: 'journal_no', label: 'Journal No' },
  { key: 'journal_date', label: 'Date', type: 'date' },
  { key: 'journal_type', label: 'Type' },
  { key: 'narration', label: 'Narration' },
  { key: 'total_debit', label: 'Amount', type: 'money', align: 'right' },
  { key: 'status', label: 'Status', badge: true },
];

export default function MemberProfile() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError('');

    api
      .post('/members/profile', { id })
      .then((payload) => {
        if (!cancelled) setData(payload.data);
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <div className="card empty-state">Loading member...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!data) return null;

  const { member, savings, dps, journals } = data;

  return (
    <section className="page">
      <PageCard>
        <PageCardHeader
          title={member.name_en}
          subtitle={`${member.member_no} · ${member.member_group} · ${member.branch_name || 'No branch'}`}
          actions={
            <>
              <Link
                className="btn btn-primary btn-sm"
                to={`/members/${member.id}/statement`}
              >
                Print statement
              </Link>
              <Link className="btn btn-secondary btn-sm" to="/members">
                ← Back to members
              </Link>
            </>
          }
        />

        <PageCardBody>
          <dl className="detail-grid">
            <div>
              <dt>Member No</dt>
              <dd>{member.member_no}</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>{member.member_role}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                <span className={statusClass(member.status)}>{member.status}</span>
              </dd>
            </div>
            <div>
              <dt>Joined</dt>
              <dd>{formatDate(member.joining_date)}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{member.phone || '—'}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{member.email || '—'}</dd>
            </div>
            <div>
              <dt>Gender</dt>
              <dd>{member.gender}</dd>
            </div>
            <div>
              <dt>Shares</dt>
              <dd>{member.share_count}</dd>
            </div>
            <div>
              <dt>NID</dt>
              <dd>{member.nid_number || '—'}</dd>
            </div>
            <div className="detail-wide">
              <dt>Address</dt>
              <dd>{member.present_address || '—'}</dd>
            </div>
            <div className="detail-wide">
              <dt>Portfolio</dt>
              <dd>
                {savings.length} savings account(s) · {dps.length} DPS account(s) ·{' '}
                {journals.length} journal(s)
              </dd>
            </div>
          </dl>
        </PageCardBody>
      </PageCard>

      <PageCard>
        <PageCardHeader title="Savings accounts" subtitle={`${savings.length} account(s)`} />
        <PageCardBody padded={false}>
          <DataTable
            columns={SAVINGS_COLUMNS}
            rows={savings}
            emptyText="This member has no savings accounts"
            exportFileName="member-savings"
          />
        </PageCardBody>
      </PageCard>

      <PageCard>
        <PageCardHeader title="DPS accounts" subtitle={`${dps.length} account(s)`} />
        <PageCardBody padded={false}>
          <DataTable
            columns={DPS_COLUMNS}
            rows={dps}
            emptyText="This member has no DPS accounts"
            exportFileName="member-dps"
          />
        </PageCardBody>
      </PageCard>

      <PageCard>
        <PageCardHeader
          title="Journals"
          subtitle={`${journals.length} ledger entr(ies) linked to this member`}
        />
        <PageCardBody padded={false}>
          <DataTable
            columns={JOURNAL_COLUMNS}
            rows={journals}
            emptyText="No journal entries linked to this member"
            exportFileName="member-journals"
            footer={
              journals.length > 0 ? (
                <tr>
                  <td colSpan={4}>Total debit</td>
                  <td className="align-right">
                    {formatMoney(
                      journals.reduce((sum, journal) => sum + Number(journal.total_debit), 0),
                    )}
                  </td>
                  <td />
                </tr>
              ) : undefined
            }
          />
        </PageCardBody>
      </PageCard>
    </section>
  );
}
