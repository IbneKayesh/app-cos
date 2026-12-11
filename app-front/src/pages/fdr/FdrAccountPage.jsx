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
    listData,
    isBusy,
    branchOptions,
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
  } = useFdrAccount();

  return (
    <PageCard>
      <PageCardHeader
        title={formData ? (formData.id ? 'Edit FDR Account' : 'New FDR Account') : config.title}
        subtitle={formData ? 'Update the fixed deposit receipt' : config.subtitle}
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
              New FDR
            </Button>
          )
        }
      />

      <PageCardBody>
        {formData ? (
          <FdrAccountForm
            values={formData}
            onChange={handleChange}
            branches={branchOptions}
            memberAccounts={memberAccountOptions}
            parties={partyOptions}
            ledgers={ledgerOptions}
          />
        ) : (
          <FdrAccountList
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
