import { useNavigate } from 'react-router-dom';
import Button from '@/components/Button.jsx';
import { IconCheck, IconArrowLeft, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import { useMemberGroups } from '@/hooks/useMemberGroups.js';
import config from '@/models/member-groups.json';
import MemberGroupForm from './MemberGroupForm.jsx';
import MemberGroupList from './MemberGroupList.jsx';

export default function MemberGroupPage() {
  const navigate = useNavigate();
  const {
    rows,
    loading,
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
  } = useMemberGroups();

  return (
    <PageCard>
      <PageCardHeader
        title={editing ? (editing.id ? 'Edit Member Group' : 'New Member Group') : config.title}
        subtitle={
          editing
            ? 'Set the equal share value and the number of members'
            : config.subtitle
        }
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
              New group
            </Button>
          )
        }
      />

      <PageCardBody>
        {editing ? (
          <MemberGroupForm
            values={values}
            onChange={changeField}
            branches={branchOptions}
            isEdit={Boolean(editing.id)}
          />
        ) : (
          <MemberGroupList
            rows={rows}
            loading={loading}
            onOpen={(row) => navigate(`/groups/${row.id}`)}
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
