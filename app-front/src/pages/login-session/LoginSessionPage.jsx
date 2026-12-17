import { useState } from 'react';
import DataTable from '@/components/DataTable.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import PageCard, { PageCardBody, PageCardHeader } from '@/components/PageCard.jsx';
import { useLoginSessions } from '@/hooks/useLoginSessions.js';

const COLUMNS = [
  { key: 'created_at', label: 'Login Time', type: 'datetime' },
  { key: 'member_no', label: 'Member No' },
  { key: 'member_name', label: 'Member' },
  { key: 'member_group', label: 'Group' },
  { key: 'branch_name', label: 'Branch' },
  { key: 'status', label: 'Status', badge: true },
];

const STATUS_OPTIONS = [
  { value: 'Login', label: 'Login' },
  { value: 'Logout', label: 'Logout' },
];

export default function LoginSessionPage() {
  const sessions = useLoginSessions();
  const { pgView, pgName, isBusy, error, listData, formData } = sessions;
  const [status, setStatus] = useState('');

  const visibleRows = sessions.listData.filter(
    (row) => !status || row.status === status,
  );

  return (
    <PageCard>
      <PageCardHeader
        title={pgName.title}
        subtitle={pgName.subtitle}
      />

      {pgView === "form" ? (
        <PageCardBody />
      ) : (
      <PageCardBody>
        <div className="table-filters">
          <Dropdown
            className="input-auto"
            value={status}
            placeholder="All statuses"
            options={STATUS_OPTIONS}
            onChange={(event) => setStatus(event.target.value)}
          />
        </div>

        <DataTable
          columns={COLUMNS}
          rows={visibleRows}
          loading={sessions.isBusy}
          emptyText="No login sessions found"
          searchPlaceholder="Search member or branch..."
          exportFileName="login-sessions"
        />
      </PageCardBody>
      )}
    </PageCard>
  );
}
