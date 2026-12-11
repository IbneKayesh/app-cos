import Button from '@/components/Button.jsx';
import { IconArrowLeft, IconCheck, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import DataTable from '@/components/DataTable.jsx';
import { useTransfer } from '@/hooks/useTransfer.js';
import TransferForm from './TransferForm.jsx';

const COLUMNS = [
  { key: 'journal_no', label: 'Voucher' },
  { key: 'journal_date', label: 'Date', type: 'date' },
  { key: 'narration', label: 'Narration' },
  { key: 'total_debit', label: 'Amount', type: 'money', align: 'right' },
  { key: 'branch_name', label: 'Branch' },
  { key: 'status', label: 'Status', badge: true },
];

/** Move money between Savings, DPS, FDR and Loan accounts. */
export default function TransferPage() {
  const transfer = useTransfer();

  return (
    <PageCard>
      <PageCardHeader
        title={transfer.open ? 'New Inter-product Transfer' : 'Inter-product Transfers'}
        subtitle={
          transfer.open
            ? 'Move money between savings, DPS, FDR and loan accounts'
            : 'Transfers posted between product accounts'
        }
        actions={
          transfer.open ? (
            <Button
              variant="secondary"
              size="sm"
              icon={<IconArrowLeft />}
              onClick={transfer.closeTransfer}
            >
              Back to list
            </Button>
          ) : (
            <Button size="sm" icon={<IconPlus />} onClick={transfer.openTransfer}>
              New transfer
            </Button>
          )
        }
      />

      <PageCardBody>
        {transfer.open ? (
          <TransferForm
            values={transfer.values}
            onChange={transfer.changeField}
            accountsFor={transfer.accountsFor}
          />
        ) : (
          <DataTable
            columns={COLUMNS}
            rows={transfer.rows}
            loading={transfer.loading}
            emptyText="No transfers found"
            searchPlaceholder="Search voucher or narration..."
            exportFileName="inter-product-transfers"
          />
        )}
      </PageCardBody>

      {transfer.open && (
        <PageCardFooter
          right={
            <>
              <Button variant="secondary" onClick={transfer.closeTransfer}>
                Cancel
              </Button>
              <Button icon={<IconCheck />} onClick={transfer.handleSubmit} disabled={transfer.saving}>
                {transfer.saving ? 'Posting...' : 'Post transfer'}
              </Button>
            </>
          }
        />
      )}
    </PageCard>
  );
}
