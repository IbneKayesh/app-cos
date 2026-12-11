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
    listData,
    isBusy,
    error,
    formData,
    handleCreate,
    handleEdit,
    handleClose,
    handleChange,
    handleSubmit,
    handleDelete,
  } = useBranch();

  return (
    <PageCard>
      <PageCardHeader
        title={formData ? (formData.id ? 'Edit Branch' : 'New Branch') : config.title}
        subtitle={formData ? 'Update the branch details' : config.subtitle}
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
              New branch
            </Button>
          )
        }
      />

      <PageCardBody>
        {formData ? (
          <BranchForm values={formData} onChange={handleChange} />
        ) : (
          <BranchList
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
