import Button from '@/components/Button.jsx';
import { IconCheck, IconArrowLeft, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import { useSociety } from '@/hooks/useSociety.js';
import config from '@/models/societies.json';
import SocietyForm from '@/pages/society/SocietyForm.jsx';
import SocietyList from '@/pages/society/SocietyList.jsx';

export default function SocietyPage() {
  const {
    rows,
    loading,
    editing,
    values,
    saving,
    openCreate,
    openEdit,
    closeModal,
    changeField,
    handleSubmit,
    handleDelete,
  } = useSociety();

  return (
    <PageCard>
      <PageCardHeader
        title={editing ? (editing.id ? 'Edit Society' : 'New Society') : config.title}
        subtitle={editing ? 'Update the society profile and settings' : config.subtitle}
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
              New society
            </Button>
          )
        }
      />

      <PageCardBody>
        {editing ? (
          <SocietyForm values={values} onChange={changeField} />
        ) : (
          <SocietyList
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
