import { useState } from 'react';
import Button from '@/components/Button.jsx';
import DataTable from '@/components/DataTable.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import Modal from '@/components/Modal.jsx';
import { useDpsSchedule } from '@/hooks/useDpsSchedule.js';
import config from '@/models/dps-schedules.json';

/** Installments belonging to one DPS account, opened from the account list. */
const STATUS_FILTER = (config.filters || []).find((filter) => filter.name === 'status');

export default function DpsAccountSchedule({ account, onClose }) {
  const { listData, isBusy, error } = useDpsSchedule(account.id);
  const [status, setStatus] = useState('');
  const visibleRows = status ? listData.filter((row) => row.status === status) : listData;

  return (
    <Modal
      title={`Schedules — ${account.account_no}`}
      label="DPS account schedules"
      size="lg"
      onClose={onClose}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      {STATUS_FILTER && (
        <div className="table-filters">
          <Dropdown
            className="input-auto"
            value={status}
            placeholder={`${STATUS_FILTER.label}: All`}
            options={STATUS_FILTER.options}
            onChange={(event) => setStatus(event.target.value)}
          />
        </div>
      )}
      <DataTable
        columns={config.columns}
        rows={visibleRows}
        loading={isBusy}
        emptyText="This DPS account has no installments"
        searchPlaceholder="Search installments..."
        exportFileName={`dps-schedule-${account.account_no || 'account'}`}
      />
    </Modal>
  );
}
