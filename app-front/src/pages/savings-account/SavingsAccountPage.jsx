import Button from '@/components/Button.jsx';
import { IconCheck, IconArrowLeft, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import { useSavingsAccount } from '@/hooks/useSavingsAccount.js';
import config from '@/models/savings-accounts.json';
import SavingsAccountForm from './SavingsAccountForm.jsx';
import SavingsAccountList from './SavingsAccountList.jsx';

export default function SavingsAccountPage() {
  const {
    listData,
    isBusy,
    error,
    memberAccountOptions,
    partyOptions,
    ledgerOptions,
    formData,
    handleCreate,
    handleEdit,
    handleClose,
    handleChange,
    handleSubmit,
    handleDelete,
  } = useSavingsAccount();

  return (
    <PageCard>
      <PageCardHeader
        title={formData ? (formData.id ? 'Edit Savings Account' : 'New Savings Account') : config.title}
        subtitle={formData ? 'Update the savings account' : config.subtitle}
        actions={
          formData ? (
            <Button
              variant="secondary"
              size="sm"
              icon={<IconArrowLeft />}
              onClick={handleClose}
            >
              Back to list
            </Button>
          ) : (
            <Button size="sm" icon={<IconPlus />} onClick={handleCreate}>
              New savings
            </Button>
          )
        }
      />

      <PageCardBody>
        {formData ? (
          <SavingsAccountForm
            values={formData}
            onChange={handleChange}
            memberAccounts={memberAccountOptions}
            parties={partyOptions}
            ledgers={ledgerOptions}
          />
        ) : (
          <SavingsAccountList
            rows={listData}
            loading={isBusy}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      </PageCardBody>

      {formData && (
        <PageCardFooter
          right={
            <>
              <Button variant="secondary" onClick={handleClose}>
                Cancel
              </Button>
              <Button icon={<IconCheck />} onClick={handleSubmit} disabled={isBusy}>
                {isBusy ? 'Saving...' : formData.id ? 'Save changes' : 'Create'}
              </Button>
            </>
          }
        />
      )}
    </PageCard>
  );
}
