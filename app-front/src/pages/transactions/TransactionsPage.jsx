import Button from '@/components/Button.jsx';
import { IconArrowLeft, IconCheck, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import { useTransactions } from '@/hooks/useTransactions.js';
import TransactionForm from './TransactionForm.jsx';
import TransactionList from './TransactionList.jsx';

/** Transaction entry and history page for one product kind. */
export default function TransactionsPage({ kind }) {
  const {
    label,
    rows,
    loading,
    open,
    values,
    saving,
    accounts,
    cashAccounts,
    openEntry,
    closeEntry,
    changeField,
    handleSubmit,
  } = useTransactions(kind);

  const entryTitle = values.transaction_type
    ? `${label} ${values.transaction_type}`
    : `${label} Transaction`;

  return (
    <PageCard>
      <PageCardHeader
        title={open ? entryTitle : `${label} Transactions`}
        subtitle={
          open
            ? 'Post a collection or withdrawal to the ledger'
            : `Collections, withdrawals and their journal entries`
        }
        actions={
          open ? (
            <Button
              variant="secondary"
              size="sm"
              icon={<IconArrowLeft />}
              onClick={closeEntry}
            >
              Back to list
            </Button>
          ) : (
            <>
              <Button size="sm" icon={<IconPlus />} onClick={() => openEntry('Collection')}>
                New collection
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={<IconPlus />}
                onClick={() => openEntry('Withdrawal')}
              >
                New withdrawal
              </Button>
            </>
          )
        }
      />

      <PageCardBody>
        {open ? (
          <TransactionForm
            label={label}
            values={values}
            onChange={changeField}
            accounts={accounts}
            cashAccounts={cashAccounts}
          />
        ) : (
          <TransactionList rows={rows} loading={loading} label={label} />
        )}
      </PageCardBody>

      {open && (
        <PageCardFooter
          right={
            <>
              <Button variant="secondary" onClick={closeEntry}>
                Cancel
              </Button>
              <Button icon={<IconCheck />} onClick={handleSubmit} disabled={saving}>
                {saving ? 'Posting...' : 'Post entry'}
              </Button>
            </>
          }
        />
      )}
    </PageCard>
  );
}
