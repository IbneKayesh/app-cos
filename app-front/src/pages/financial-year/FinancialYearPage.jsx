import Button from '@/components/Button.jsx';
import { IconCheck, IconArrowLeft, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import { useFinancialYear } from '@/hooks/useFinancialYear.js';
import config from '@/models/financial-years.json';
import FinancialYearForm from './FinancialYearForm.jsx';
import FinancialYearList from './FinancialYearList.jsx';

export default function FinancialYearPage() {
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
  } = useFinancialYear();

  return (
    <PageCard>
      <PageCardHeader
        title={editing ? (editing.id ? 'Edit Financial Year' : 'New Financial Year') : config.title}
        subtitle={editing ? 'Update the financial year' : config.subtitle}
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
              New financial year
            </Button>
          )
        }
      />

      <PageCardBody>
        {editing ? (
          <FinancialYearForm values={values} onChange={changeField} />
        ) : (
          <FinancialYearList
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
