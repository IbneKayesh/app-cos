import { useNavigate } from 'react-router-dom';
import Button from '@/components/Button.jsx';
import { IconCheck, IconArrowLeft, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import { useMemberGroups } from '@/hooks/useMemberGroups.js';
import MemberGroupForm from './MemberGroupForm.jsx';
import MemberGroupList from './MemberGroupList.jsx';

export default function MemberGroupPage() {
  const navigate = useNavigate();
  const {
    pgView,
    pgName,
    isBusy,
    error,
    listData,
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
        title={pgName.title}
        subtitle={pgName.subtitle}
        actions={
          pgView === "form" ? (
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
        {pgView === "form" ? (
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

      {pgView === "form" && (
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
