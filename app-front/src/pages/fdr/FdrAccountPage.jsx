import Button from '@/components/Button.jsx';
import { IconCheck, IconArrowLeft, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import { useFdrAccount } from '@/hooks/useFdrAccount.js';
import config from '@/models/fdr-accounts.json';
import FdrAccountForm from './FdrAccountForm.jsx';
import FdrAccountList from './FdrAccountList.jsx';

export default function FdrAccountPage() {
  const {
    rows,
    loading,
    branchOptions,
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
  } = useFdrAccount();

  return (
    <PageCard>
      <PageCardHeader
        title={editing ? (editing.id ? 'Edit FDR Account' : 'New FDR Account') : config.title}
        subtitle={editing ? 'Update the fixed deposit receipt' : config.subtitle}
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
              New FDR
            </Button>
          )
        }
      />

      <PageCardBody>
        {editing ? (
          <FdrAccountForm
            values={values}
            onChange={changeField}
            branches={branchOptions}
            memberAccounts={memberAccountOptions}
            parties={partyOptions}
            ledgers={ledgerOptions}
          />
        ) : (
          <FdrAccountList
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
