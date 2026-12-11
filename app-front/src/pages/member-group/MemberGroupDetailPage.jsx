import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '@/components/Button.jsx';
import DataTable from '@/components/DataTable.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import Modal from '@/components/Modal.jsx';
import PageCard, { PageCardBody, PageCardHeader } from '@/components/PageCard.jsx';
import { IconArrowLeft, IconPlus } from '@/icons/index.jsx';
import { useMemberGroupDetail } from '@/hooks/useMemberGroupDetail.js';
import { formatMoney, statusClass } from '@/lib/format.js';

const PAYOUT_COLUMNS = [
  { key: 'cycle_month', label: 'Month', align: 'right' },
  { key: 'winner_name', label: 'Winner' },
  { key: 'winner_member_no', label: 'Member No' },
  { key: 'amount', label: 'Payout', type: 'money', align: 'right' },
  { key: 'payout_date', label: 'Date', type: 'date' },
  { key: 'status', label: 'Status', badge: true },
];

function StatCard({ label, value, hint, accent }) {
  return (
    <article className={`stat-card ${accent ? `stat-${accent}` : ''}`}>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
      {hint && <span className="stat-hint">{hint}</span>}
    </article>
  );
}

export default function MemberGroupDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const group = useMemberGroupDetail(id);

  const [addOpen, setAddOpen] = useState(false);
  const [memberToAdd, setMemberToAdd] = useState('');
  const [drawOpen, setDrawOpen] = useState(false);
  const [winnerToSet, setWinnerToSet] = useState('');

  if (group.isBusy) return <div className="card empty-state">Loading group...</div>;
  if (!group.listData) return null;

  const { group: header, members, deposits, payouts, summary } = group.listData;
  const months = Array.from({ length: Number(header.member_limit) }, (_, index) => index + 1);
  const paidCells = new Set(
    deposits.map((row) => `${row.cycle_month}:${row.member_id}`),
  );
  const existingIds = new Set(members.map((row) => row.member_id));
  const joinOptions = group.allMembers
    .filter((row) => !existingIds.has(row.id))
    .map((row) => ({
      value: row.id,
      label: `${row.member_no} — ${row.name_en}`,
    }));
  const eligible = members
    .filter((row) => !row.won_month && row.status === 'Active')
    .map((row) => ({
      value: row.member_id,
      label: `${row.member_no} — ${row.name_en}`,
    }));

  const handleCollect = async () => {
    await group.collect();
  };

  const handleAdd = async () => {
    const meta = await group.addMember(memberToAdd);
    if (meta !== null) {
      setAddOpen(false);
      setMemberToAdd('');
    }
  };

  const handleDraw = async () => {
    const meta = await group.draw(winnerToSet || undefined);
    if (meta !== null) {
      setDrawOpen(false);
      setWinnerToSet('');
    }
  };

  return (
    <section className="page">
      <PageCard>
        <PageCardHeader
          title={`${header.group_no} — ${header.group_name}`}
          subtitle={`${header.branch_name || 'No branch'} · share ${formatMoney(
            header.share_value,
          )} × ${header.member_limit} members = ${formatMoney(header.payout_amount)} full payout`}
          actions={
            <Button
              variant="secondary"
              size="sm"
              icon={<IconArrowLeft />}
              onClick={() => navigate('/groups')}
            >
              Back to groups
            </Button>
          }
        />

        <PageCardBody>
          <div className="stat-grid">
            <StatCard
              label="Members"
              value={`${summary.member_count} / ${summary.member_limit}`}
              hint={summary.member_count === summary.member_limit ? 'Group is full' : 'Add members to start'}
              accent="teal"
            />
            <StatCard
              label="Share Value"
              value={formatMoney(summary.share_value)}
              hint="Per member, every month"
              accent="blue"
            />
            <StatCard
              label="Collected"
              value={formatMoney(summary.total_collected)}
              hint={`${summary.collected_months} month(s) collected`}
              accent="amber"
            />
            <StatCard
              label="Paid Out"
              value={formatMoney(summary.total_paid_out)}
              hint={`${summary.paid_months} winner(s) · ${summary.remaining_members} left`}
              accent="green"
            />
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 8,
              marginTop: 14,
            }}
          >
            <span className={statusClass(header.status)}>{header.status}</span>
            <span className="muted">
              Started {header.start_date} · {summary.collected_months} of {header.member_limit} months
            </span>
            <span style={{ flex: 1 }} />
            <Button
              variant="secondary"
              size="sm"
              icon={<IconPlus />}
              disabled={group.isBusy || header.status !== 'Active' || summary.member_count >= summary.member_limit}
              onClick={() => setAddOpen(true)}
            >
              Add member
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={group.isBusy || !summary.can_collect}
              onClick={handleCollect}
            >
              {summary.next_collect_month
                ? `Collect month ${summary.next_collect_month}`
                : 'Collection not available'}
            </Button>
            <Button
              size="sm"
              disabled={group.isBusy || !summary.can_draw}
              onClick={() => setDrawOpen(true)}
            >
              {summary.next_draw_month
                ? `Draw winner · month ${summary.next_draw_month}`
                : 'Draw not available'}
            </Button>
          </div>

          {!summary.can_collect && !summary.can_draw && !summary.is_complete && (
            <p className="muted" style={{ marginTop: 8 }}>
              {summary.member_count < summary.member_limit
                ? `Add ${summary.member_limit - summary.member_count} more member(s) before collecting.`
                : summary.collected_months === summary.paid_months
                  ? 'Collect this month to continue.'
                  : 'Draw the winner for the collected month before collecting again.'}
            </p>
          )}
        </PageCardBody>
      </PageCard>

      <PageCard>
        <PageCardHeader
          title="Deposit matrix"
          subtitle="Every member pays the same share each month; one member wins that month's collection"
        />
        <PageCardBody>
          {members.length === 0 ? (
            <p className="muted">No members in this group yet.</p>
          ) : (
            <div className="table-scroll">
              <table className="table">
                <thead>
                  <tr>
                    <th>Member No</th>
                    <th>Name</th>
                    {months.map((month) => (
                      <th key={month} style={{ textAlign: 'center' }}>
                        M{month}
                      </th>
                    ))}
                    <th>Won</th>
                    <th className="actions-col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((member) => (
                    <tr key={member.id}>
                      <td>{member.member_no}</td>
                      <td>{member.name_en}</td>
                      {months.map((month) => (
                        <td key={month} style={{ textAlign: 'center' }}>
                          {paidCells.has(`${month}:${member.member_id}`) ? '✓' : '·'}
                        </td>
                      ))}
                      <td>{member.won_month ? `M${member.won_month}` : '—'}</td>
                      <td className="actions-col">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="link-btn danger"
                          disabled={group.isBusy || summary.collected_months > 0}
                          onClick={() => group.removeMember(member)}
                        >
                          Remove
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </PageCardBody>
      </PageCard>

      <PageCard>
        <PageCardHeader title="Monthly winners" subtitle={`${payouts.length} paid`} />
        <PageCardBody>
          <DataTable
            columns={PAYOUT_COLUMNS}
            rows={payouts}
            emptyText="No winner drawn yet"
            exportFileName={`group-${header.group_no}-winners`}
            pageSize={12}
          />
        </PageCardBody>
      </PageCard>

      {addOpen && (
        <Modal
          title="Add member"
          label="Add member"
          onClose={() => setAddOpen(false)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setAddOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAdd} disabled={group.isBusy || !memberToAdd}>
                Add
              </Button>
            </>
          }
        >
          <Dropdown
            label="Member"
            placeholder="Select a member"
            options={joinOptions}
            value={memberToAdd}
            onChange={(event) => setMemberToAdd(event.target.value)}
          />
          <p className="muted" style={{ marginTop: 8 }}>
            {summary.member_limit - summary.member_count} slot(s) left in this group.
          </p>
        </Modal>
      )}

      {drawOpen && (
        <Modal
          title={`Draw winner for month ${summary.next_draw_month}`}
          label="Draw winner"
          onClose={() => setDrawOpen(false)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setDrawOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleDraw} disabled={group.isBusy}>
                Draw & pay {formatMoney(summary.payout_amount)}
              </Button>
            </>
          }
        >
          <Dropdown
            label="Winner"
            placeholder="Random — let the system pick"
            options={eligible}
            value={winnerToSet}
            onChange={(event) => setWinnerToSet(event.target.value)}
          />
          <p className="muted" style={{ marginTop: 8 }}>
            Only members who have not won before are eligible. Leave empty to pick at
            random.
          </p>
        </Modal>
      )}
    </section>
  );
}
