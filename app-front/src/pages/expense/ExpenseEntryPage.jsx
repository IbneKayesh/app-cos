import Button from '@/components/Button.jsx';
import { IconArrowLeft, IconCheck, IconEye, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import DataTable from '@/components/DataTable.jsx';
import { useExpenseEntry } from '@/hooks/useExpenseEntry.js';
import TransactionView from '../transactions/savings/TransactionView.jsx';
import ExpenseEntryForm from './ExpenseEntryForm.jsx';

/** Records expenses against an expense category's ledger and sub-ledger. */
export default function ExpenseEntryPage() {
  const expense = useExpenseEntry();

  const columns = [
    { key: 'journal_no', label: 'Voucher' },
    { key: 'journal_date', label: 'Date', type: 'date' },
    { key: 'narration', label: 'Expense' },
    { key: 'total_debit', label: 'Amount', type: 'money', align: 'right' },
    { key: 'branch_name', label: 'Branch' },
    { key: 'status', label: 'Status', badge: true },
    {
      key: '#',
      label: 'Action',
      className: 'actions-col',
      sortable: false,
      body: (row) => (
        <Button variant="link" size="sm" icon={<IconEye />} onClick={() => expense.handleView(row)}>
          View
        </Button>
      ),
    },
  ];

  return (
    <PageCard>
      <PageCardHeader
        title={expense.pgName.title}
        subtitle={expense.pgName.subtitle}
        actions={
          expense.pgView === 'form' || expense.pgView === 'view' ? (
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
        {expense.pgView === 'form' ? (
          <ExpenseEntryForm
            values={expense.formData}
            onChange={expense.handleChange}
            categories={expense.categories}
            branches={expense.branches}
            cashAccounts={expense.cashAccounts}
          />
        ) : expense.pgView === 'view' ? (
          <TransactionView values={expense.formData} lines={expense.formDataItems} />
        ) : (
          <DataTable
            columns={columns}
            rows={expense.listData}
            loading={expense.isBusy}
            emptyText="No expenses found"
            searchPlaceholder="Search voucher or expense..."
            exportFileName="expenses"
          />
        )}
      </PageCardBody>

      {expense.pgView === 'form' && (
        <PageCardFooter
          right={
            <>
              <Button variant="secondary" onClick={expense.closeEntry}>
                Cancel
              </Button>
              <Button icon={<IconCheck />} onClick={expense.handleSubmit} disabled={expense.isBusy}>
                {expense.isBusy ? 'Posting...' : 'Post expense'}
              </Button>
            </>
          }
        />
      )}
    </PageCard>
  );
}
