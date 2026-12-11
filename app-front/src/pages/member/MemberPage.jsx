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
    rows,
    loading,
    error,
    branchOptions,
    editing,
    values,
    saving,
    openCreate,
    openEdit,
    closeModal,
    changeField,
    handleSubmit,
    handleDelete,
  } = useMember();

  return (
    <PageCard>
      <PageCardHeader
        title={editing ? (editing.id ? 'Edit Member' : 'New Member') : config.title}
        subtitle={editing ? 'Update the member details' : config.subtitle}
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
              New member
            </Button>
          )
        }
      />

      <PageCardBody>
        {editing ? (
          <MemberForm
            values={values}
            onChange={changeField}
            isEdit={Boolean(editing.id)}
            branches={branchOptions}
          />
        ) : (
          <MemberList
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
