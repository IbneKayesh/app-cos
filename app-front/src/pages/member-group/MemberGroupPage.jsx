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
    listData,
    isBusy,
    branchOptions,
    formData,
    handleCreate,
    handleEdit,
    handleClose,
    handleChange,
    handleSubmit,
    handleDelete,
  } = useMemberGroups();

  return (
    <PageCard>
      <PageCardHeader
        title={formData ? (formData.id ? 'Edit Member Group' : 'New Member Group') : config.title}
        subtitle={
          formData
            ? 'Set the equal share value and the number of members'
            : config.subtitle
        }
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
              New group
            </Button>
          )
        }
      />

      <PageCardBody>
        {formData ? (
          <MemberGroupForm
            values={formData}
            onChange={handleChange}
            branches={branchOptions}
            isEdit={Boolean(formData.id)}
          />
        ) : (
          <MemberGroupList
            rows={listData}
            loading={isBusy}
            onOpen={(row) => navigate(`/groups/${row.id}`)}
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
