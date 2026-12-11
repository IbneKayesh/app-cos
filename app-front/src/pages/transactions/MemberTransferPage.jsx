import Button from '@/components/Button.jsx';
import { IconArrowLeft, IconCheck, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import DataTable from '@/components/DataTable.jsx';
import { useMemberTransfer } from '@/hooks/useMemberTransfer.js';
import MemberTransferForm from './MemberTransferForm.jsx';

const COLUMNS = [
  { key: 'journal_no', label: 'Voucher' },
  { key: 'journal_date', label: 'Date', type: 'date' },
  { key: 'narration', label: 'Narration' },
  { key: 'total_debit', label: 'Amount', type: 'money', align: 'right' },
  { key: 'branch_name', label: 'Branch' },
  { key: 'status', label: 'Status', badge: true },
];

/** Savings transfer between one member and another. */
export default function MemberTransferPage() {
  const transfer = useMemberTransfer();

  return (
    <PageCard>
      <PageCardHeader
        title={transfer.formData ? 'New Member to Member Transfer' : 'Member Transfers'}
        subtitle={
          transfer.formData
            ? 'Move savings from one member to another through their sub-ledgers'
            : 'Savings transfers posted between members'
        }
        actions={
          transfer.formData ? (
            <Button
              variant="secondary"
              size="sm"
              icon={<IconArrowLeft />}
              onClick={transfer.closeTransfer}
            >
              Back to list
            </Button>
          ) : (
            <Button size="sm" icon={<IconPlus />} onClick={transfer.formDataTransfer}>
              New member transfer
            </Button>
          )
        }
      />

      <PageCardBody>
        {transfer.formData ? (
          <MemberTransferForm
            values={transfer.formData}
            onChange={transfer.handleChange}
            accounts={transfer.accounts}
          />
        ) : (
          <DataTable
            columns={COLUMNS}
            rows={transfer.listData}
            loading={transfer.isBusy}
            emptyText="No member transfers found"
            searchPlaceholder="Search voucher or narration..."
            exportFileName="member-transfers"
          />
        )}
      </PageCardBody>

      {transfer.formData && (
        <PageCardFooter
          right={
            <>
              <Button variant="secondary" onClick={transfer.closeTransfer}>
                Cancel
              </Button>
              <Button icon={<IconCheck />} onClick={transfer.handleSubmit} disabled={transfer.isBusy}>
                {transfer.isBusy ? 'Posting...' : 'Post transfer'}
              </Button>
            </>
          }
        />
      )}
    </PageCard>
  );
}
