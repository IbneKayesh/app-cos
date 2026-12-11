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
        title={transfer.formData ? 'New Inter-product Transfer' : 'Inter-product Transfers'}
        subtitle={
          transfer.formData
            ? 'Move money between savings, DPS, FDR and loan accounts'
            : 'Transfers posted between product accounts'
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
              New transfer
            </Button>
          )
        }
      />

      <PageCardBody>
        {transfer.formData ? (
          <TransferForm
            values={transfer.formData}
            onChange={transfer.handleChange}
            accountsFor={transfer.accountsFor}
          />
        ) : (
          <DataTable
            columns={COLUMNS}
            rows={transfer.listData}
            loading={transfer.isBusy}
            emptyText="No transfers found"
            searchPlaceholder="Search voucher or narration..."
            exportFileName="inter-product-transfers"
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
