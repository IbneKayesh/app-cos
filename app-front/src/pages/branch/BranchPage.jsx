import Button from '@/components/Button.jsx';
import { IconCheck, IconArrowLeft, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import { useBranch } from '@/hooks/useBranch.js';
import config from '@/models/branches.json';
import BranchForm from './BranchForm.jsx';
import BranchList from './BranchList.jsx';

export default function BranchPage() {
  const {
    rows,
    loading,
    error,
    editing,
    values,
    saving,
    openCreate,
    openEdit,
    closeModal,
    changeField,
    handleSubmit,
    handleDelete,
  } = useBranch();

  return (
    <PageCard>
      <PageCardHeader
        title={editing ? (editing.id ? 'Edit Branch' : 'New Branch') : config.title}
        subtitle={editing ? 'Update the branch details' : config.subtitle}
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
              New branch
            </Button>
          )
        }
      />

      <PageCardBody>
        {editing ? (
          <BranchForm values={values} onChange={changeField} />
        ) : (
          <BranchList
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
