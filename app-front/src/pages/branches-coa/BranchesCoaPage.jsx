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
    rows,
    loading,
    editing,
    values,
    saving,
    branches,
    accounts,
    openCreate,
    openEdit,
    closeModal,
    changeField,
    handleSubmit,
    handleDelete,
  } = useBranchesCoa();

  return (
    <PageCard>
      <PageCardHeader
        title={editing ? (editing.id ? 'Edit Branch Ledger' : 'New Branch Ledger') : config.title}
        subtitle={editing ? 'Map a ledger account to this branch' : config.subtitle}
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
              New branch ledger
            </Button>
          )
        }
      />

      <PageCardBody>
        {editing ? (
          <BranchesCoaForm
            values={values}
            onChange={changeField}
            branches={branches}
            accounts={accounts}
          />
        ) : (
          <BranchesCoaList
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
