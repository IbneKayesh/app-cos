import Button from '@/components/Button.jsx';
import { IconArrowLeft, IconCheck, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import { useSavingsTransactions } from '@/hooks/useSavingsTransactions.js';
import TransactionForm from './TransactionForm.jsx';
import TransactionList from './TransactionList.jsx';

/** Transaction entry and history page for one product kind. */
export default function SavingsTransactionsPage({ kind }) {
  const {
    label,
    listData,
    isBusy,
    formData,
    accounts,
    cashAccounts,
    openEntry,
    closeEntry,
    handleChange,
    handleSubmit,
  } = useSavingsTransactions();

  const entryTitle = formData?.transaction_type
    ? `${label} ${formData?.transaction_type}`
    : `${label} Transaction`;

  return (
    <PageCard>
      <PageCardHeader
        title={formData ? entryTitle : `${label} Transactions`}
        subtitle={
          formData
            ? 'Post a collection or withdrawal to the ledger'
            : `Collections, withdrawals and their journal entries`
        }
        actions={
          formData ? (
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
        {formData ? (
          <TransactionForm
            label={label}
            values={formData}
            onChange={handleChange}
            accounts={accounts}
            cashAccounts={cashAccounts}
          />
        ) : (
          <TransactionList rows={listData} loading={isBusy} label={label} />
        )}
      </PageCardBody>

      {formData && (
        <PageCardFooter
          right={
            <>
              <Button variant="secondary" onClick={closeEntry}>
                Cancel
              </Button>
              <Button icon={<IconCheck />} onClick={handleSubmit} disabled={isBusy}>
                {isBusy ? 'Posting...' : 'Post entry'}
              </Button>
            </>
          }
        />
      )}
    </PageCard>
  );
}
