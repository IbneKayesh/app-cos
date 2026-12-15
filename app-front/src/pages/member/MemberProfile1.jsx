import { Link, useParams } from 'react-router-dom';
import DataTable from '@/components/DataTable.jsx';
import PageCard, { PageCardBody, PageCardHeader } from '@/components/PageCard.jsx';
import { useMemberProfile } from '@/hooks/useMember.js';
import { formatDate, formatMoney, statusClass } from '@/lib/format.js';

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

const FDR_COLUMNS = [
  { key: 'fdr_no', label: 'FDR No' },
  { key: 'account_no', label: 'Member Account' },
  { key: 'product_name', label: 'Product' },
  { key: 'principal_amount', label: 'Principal', type: 'money', align: 'right' },
  { key: 'profit_rate', label: 'Profit Rate %' },
  { key: 'start_date', label: 'Start', type: 'date' },
  { key: 'maturity_date', label: 'Maturity', type: 'date' },
  { key: 'expected_maturity_amount', label: 'Maturity Value', type: 'money', align: 'right' },
  { key: 'status', label: 'Status', badge: true },
];

const GROUP_COLUMNS = [
  { key: 'group_no', label: 'Group No' },
  { key: 'group_name', label: 'Group' },
  { key: 'share_value', label: 'Share', type: 'money', align: 'right' },
  { key: 'member_count', label: 'Members', align: 'right' },
  { key: 'collected_months', label: 'Months Collected', align: 'right' },
  { key: 'total_deposited', label: 'My Deposits', type: 'money', align: 'right' },
  { key: 'won_month', label: 'Won' },
  { key: 'group_status', label: 'Status', badge: true },
];

const JOURNAL_COLUMNS = [
  { key: 'journal_no', label: 'Journal No' },
  { key: 'journal_date', label: 'Date', type: 'date' },
  { key: 'journal_type', label: 'Type' },
  { key: 'narration', label: 'Narration' },
  { key: 'total_debit', label: 'Amount', type: 'money', align: 'right' },
  { key: 'status', label: 'Status', badge: true },
];

export default function MemberProfile1() {
  const { id } = useParams();
  const { listData, error, isBusy } = useMemberProfile('8cba5dc2-5b5e-43d4-bd85-a975e9a5e269');

  if (isBusy) return <div className="card empty-state">Loading member...</div>;
  if (error) return null;
  if (!listData) return null;

  const { member, savings, dps, fdr, groups, journals } = listData;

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
                {fdr.length} FDR account(s) · {groups.length} group(s) ·{' '}
                {journals.length} journal(s)
              </dd>
            </div>
          </dl>
        </PageCardBody>
      </PageCard>

      <PageCard>
        <PageCardHeader title="Savings accounts" subtitle={`${savings.length} account(s)`} />
        <PageCardBody>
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
        <PageCardBody>
          <DataTable
            columns={DPS_COLUMNS}
            rows={dps}
            emptyText="This member has no DPS accounts"
            exportFileName="member-dps"
          />
        </PageCardBody>
      </PageCard>

      <PageCard>
        <PageCardHeader title="FDR accounts" subtitle={`${fdr.length} account(s)`} />
        <PageCardBody>
          <DataTable
            columns={FDR_COLUMNS}
            rows={fdr}
            emptyText="This member has no FDR accounts"
            exportFileName="member-fdr"
          />
        </PageCardBody>
      </PageCard>

      <PageCard>
        <PageCardHeader
          title="Member groups"
          subtitle={`${groups.length} rotating savings group(s)`}
        />
        <PageCardBody>
          <DataTable
            columns={GROUP_COLUMNS}
            rows={groups}
            emptyText="This member is not in any member group"
            exportFileName="member-groups"
          />
        </PageCardBody>
      </PageCard>

      <PageCard>
        <PageCardHeader
          title="Journals"
          subtitle={`${journals.length} ledger entr(ies) linked to this member`}
        />
        <PageCardBody>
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
