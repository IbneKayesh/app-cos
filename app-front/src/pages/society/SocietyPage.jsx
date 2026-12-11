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
    listData,
    formData,
    isBusy,
    error,
    handleClose,
    handleCreate,
    handleEdit,
    handleChange,
    handleSubmit,
    handleDelete,
  } = useSociety();

  return (
    <PageCard>
      <PageCardHeader
        title={formData ? (formData.id ? 'Edit Society' : 'New Society') : config.title}
        subtitle={formData ? 'Update the society profile and settings' : config.subtitle}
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
              New society
            </Button>
          )
        }
      />

      <PageCardBody>
        {formData ? (
          <SocietyForm values={formData} onChange={handleChange} />
        ) : (
          <SocietyList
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
