import Button from '@/components/Button.jsx';
import { IconArrowLeft, IconCheck, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import DataTable from '@/components/DataTable.jsx';
import { useExpenseEntry } from '@/hooks/useExpenseEntry.js';
import ExpenseEntryForm from './ExpenseEntryForm.jsx';

const COLUMNS = [
  { key: 'journal_no', label: 'Voucher' },
  { key: 'journal_date', label: 'Date', type: 'date' },
  { key: 'narration', label: 'Expense' },
  { key: 'total_debit', label: 'Amount', type: 'money', align: 'right' },
  { key: 'branch_name', label: 'Branch' },
  { key: 'status', label: 'Status', badge: true },
];

/** Records expenses against an expense category's ledger and sub-ledger. */
export default function ExpenseEntryPage() {
  const expense = useExpenseEntry();

  return (
    <PageCard>
      <PageCardHeader
        title={expense.open ? 'New Expense Entry' : 'Expenses'}
        subtitle={
          expense.open
            ? 'Post an expense to its ledger and sub-ledger party'
            : 'Expense vouchers posted to the ledger'
        }
        actions={
          expense.open ? (
            <Button
              variant="secondary"
              size="sm"
              icon={<IconArrowLeft />}
              onClick={expense.closeEntry}
            >
              Back to list
            </Button>
          ) : (
            <Button size="sm" icon={<IconPlus />} onClick={expense.openEntry}>
              New expense
            </Button>
          )
        }
      />

      <PageCardBody>
        {expense.open ? (
          <ExpenseEntryForm
            values={expense.values}
            onChange={expense.changeField}
            categories={expense.categories}
            branches={expense.branches}
            cashAccounts={expense.cashAccounts}
          />
        ) : (
          <DataTable
            columns={COLUMNS}
            rows={expense.rows}
            loading={expense.loading}
            emptyText="No expenses found"
            searchPlaceholder="Search voucher or expense..."
            exportFileName="expenses"
          />
        )}
      </PageCardBody>

      {expense.open && (
        <PageCardFooter
          right={
            <>
              <Button variant="secondary" onClick={expense.closeEntry}>
                Cancel
              </Button>
              <Button icon={<IconCheck />} onClick={expense.handleSubmit} disabled={expense.saving}>
                {expense.saving ? 'Posting...' : 'Post expense'}
              </Button>
            </>
          }
        />
      )}
    </PageCard>
  );
}
