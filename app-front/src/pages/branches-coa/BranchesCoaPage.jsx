import Button from '@/components/Button.jsx';
import { IconCheck, IconArrowLeft, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import { useBranchesCoa } from '@/hooks/useBranchesCoa.js';
import config from '@/models/branches-coa.json';
import BranchesCoaForm from './BranchesCoaForm.jsx';
import BranchesCoaList from './BranchesCoaList.jsx';

export default function BranchesCoaPage() {
  const {
    listData,
    isBusy,
    formData,
    branches,
    accounts,
    handleCreate,
    handleEdit,
    handleClose,
    handleChange,
    handleSubmit,
    handleDelete,
  } = useBranchesCoa();

  return (
    <PageCard>
      <PageCardHeader
        title={formData ? (formData.id ? 'Edit Branch Ledger' : 'New Branch Ledger') : config.title}
        subtitle={formData ? 'Map a ledger account to this branch' : config.subtitle}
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
              New branch ledger
            </Button>
          )
        }
      />

      <PageCardBody>
        {formData ? (
          <BranchesCoaForm
            values={formData}
            onChange={handleChange}
            branches={branches}
            accounts={accounts}
          />
        ) : (
          <BranchesCoaList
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
