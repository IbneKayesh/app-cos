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
  } = useFinancialYear();

  return (
    <PageCard>
      <PageCardHeader
        title={formData ? (formData.id ? 'Edit Financial Year' : 'New Financial Year') : config.title}
        subtitle={formData ? 'Update the financial year' : config.subtitle}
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
              New financial year
            </Button>
          )
        }
      />

      <PageCardBody>
        {formData ? (
          <FinancialYearForm values={formData} onChange={handleChange} />
        ) : (
          <FinancialYearList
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
