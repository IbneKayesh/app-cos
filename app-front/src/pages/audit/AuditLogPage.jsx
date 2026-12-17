import { useState } from 'react';
import Button from '@/components/Button.jsx';
import DataTable from '@/components/DataTable.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import Modal from '@/components/Modal.jsx';
import PageCard, { PageCardBody, PageCardHeader } from '@/components/PageCard.jsx';
import { useAuditLogs } from '@/hooks/useAuditLogs.js';
import { formatDateTime } from '@/lib/format.js';

const COLUMNS = [
  { key: 'changed_at', label: 'Changed At', type: 'datetime' },
  { key: 'table_name', label: 'Table' },
  { key: 'action', label: 'Action', badge: true },
  { key: 'record_id', label: 'Record' },
  { key: 'branch_name', label: 'Branch' },
  { key: 'changed_by', label: 'Changed By' },
];

const ACTION_OPTIONS = [
  { value: 'INSERT', label: 'Insert' },
  { value: 'UPDATE', label: 'Update' },
  { value: 'DELETE', label: 'Delete' },
];

function pretty(value) {
  if (!value) return '—';
  return JSON.stringify(value, null, 2);
}

export default function AuditLogPage() {
  const audit = useAuditLogs();
  const { pgView, pgName, isBusy, error, listData, formData } = audit;
  const [table, setTable] = useState('');
  const [action, setAction] = useState('');

  const tableOptions = [...new Set(audit.listData.map((row) => row.table_name))]
    .sort()
    .map((name) => ({ value: name, label: name }));

  const visibleRows = audit.listData.filter(
    (row) =>
      (!table || row.table_name === table) && (!action || row.action === action),
  );

  return (
    <>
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
              value={table}
              placeholder="All tables"
              options={tableOptions}
              onChange={(event) => setTable(event.target.value)}
            />
            <Dropdown
              className="input-auto"
              value={action}
              placeholder="All actions"
              options={ACTION_OPTIONS}
              onChange={(event) => setAction(event.target.value)}
            />
          </div>

          <DataTable
            columns={COLUMNS}
            rows={visibleRows}
            loading={audit.isBusy}
            emptyText="No audit entries found"
            searchPlaceholder="Search table or action..."
            exportFileName="audit-logs"
            onRowClick={audit.openEntry}
          />
        </PageCardBody>
        )}
      </PageCard>

      {audit.selected && (
        <Modal
          title={`${audit.selected.action} · ${audit.selected.table_name}`}
          label="Audit entry"
          size="lg"
          onClose={audit.closeEntry}
          footer={
            <Button variant="secondary" onClick={audit.closeEntry}>
              Close
            </Button>
          }
        >
          <dl className="detail-grid">
            <div>
              <dt>Changed At</dt>
              <dd>{formatDateTime(audit.selected.changed_at)}</dd>
            </div>
            <div>
              <dt>Branch</dt>
              <dd>{audit.selected.branch_name || '—'}</dd>
            </div>
            <div>
              <dt>Record</dt>
              <dd>{audit.selected.record_id}</dd>
            </div>
            <div>
              <dt>Changed By</dt>
              <dd>{audit.selected.changed_by || '—'}</dd>
            </div>
          </dl>

          <h4>Before</h4>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: 12, maxHeight: 240, overflow: 'auto' }}>
            {pretty(audit.selected.old_data)}
          </pre>

          <h4>After</h4>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: 12, maxHeight: 240, overflow: 'auto' }}>
            {pretty(audit.selected.new_data)}
          </pre>
        </Modal>
      )}
    </>
  );
}
