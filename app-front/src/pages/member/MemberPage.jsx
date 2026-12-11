import Button from '@/components/Button.jsx';
import { IconCheck, IconArrowLeft, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import { useMember } from '@/hooks/useMember.js';
import config from '@/models/members.json';
import MemberForm from './MemberForm.jsx';
import MemberList from './MemberList.jsx';

export default function MemberPage() {
  const {
    listData,
    isBusy,
    error,
    branchOptions,
    formData,
    handleCreate,
    handleEdit,
    handleClose,
    handleChange,
    handleSubmit,
    handleDelete,
  } = useMember();

  return (
    <PageCard>
      <PageCardHeader
        title={formData ? (formData.id ? 'Edit Member' : 'New Member') : config.title}
        subtitle={formData ? 'Update the member details' : config.subtitle}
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
              New member
            </Button>
          )
        }
      />

      <PageCardBody>
        {formData ? (
          <MemberForm
            values={formData}
            onChange={handleChange}
            isEdit={Boolean(formData.id)}
            branches={branchOptions}
          />
        ) : (
          <MemberList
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
