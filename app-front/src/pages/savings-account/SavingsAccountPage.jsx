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
    rows,
    loading,
    error,
    memberAccountOptions,
    partyOptions,
    ledgerOptions,
    editing,
    values,
    saving,
    openCreate,
    openEdit,
    closeModal,
    changeField,
    handleSubmit,
    handleDelete,
  } = useSavingsAccount();

  return (
    <PageCard>
      <PageCardHeader
        title={editing ? (editing.id ? 'Edit Savings Account' : 'New Savings Account') : config.title}
        subtitle={editing ? 'Update the savings account' : config.subtitle}
        actions={
          editing ? (
            <Button
              variant="secondary"
              size="sm"
              icon={<IconArrowLeft />}
              onClick={closeModal}
            >
              Back to list
            </Button>
          ) : (
            <Button size="sm" icon={<IconPlus />} onClick={openCreate}>
              New savings
            </Button>
          )
        }
      />

      <PageCardBody>
        {editing ? (
          <SavingsAccountForm
            values={values}
            onChange={changeField}
            memberAccounts={memberAccountOptions}
            parties={partyOptions}
            ledgers={ledgerOptions}
          />
        ) : (
          <SavingsAccountList
            rows={rows}
            loading={loading}
            onEdit={openEdit}
            onDelete={handleDelete}
          />
        )}
      </PageCardBody>

      {editing && (
        <PageCardFooter
          right={
            <>
              <Button variant="secondary" onClick={closeModal}>
                Cancel
              </Button>
              <Button icon={<IconCheck />} onClick={handleSubmit} disabled={saving}>
                {saving ? 'Saving...' : editing.id ? 'Save changes' : 'Create'}
              </Button>
            </>
          }
        />
      )}
    </PageCard>
  );
}
