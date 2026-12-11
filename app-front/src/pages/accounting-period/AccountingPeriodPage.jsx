import Button from '@/components/Button.jsx';
import { IconCheck, IconArrowLeft, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import { useAccountingPeriod } from '@/hooks/useAccountingPeriod.js';
import config from '@/models/accounting-periods.json';
import AccountingPeriodForm from './AccountingPeriodForm.jsx';
import AccountingPeriodList from './AccountingPeriodList.jsx';

export default function AccountingPeriodPage() {
  const {
    listData,
    isBusy,
    error,
    yearOptions,
    formData,
    handleCreate,
    handleEdit,
    handleClose,
    handleChange,
    handleSubmit,
    handleDelete,
  } = useAccountingPeriod();

  return (
    <PageCard>
      <PageCardHeader
        title={formData ? (formData.id ? 'Edit Accounting Period' : 'New Accounting Period') : config.title}
        subtitle={formData ? 'Update the accounting period' : config.subtitle}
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
              New period
            </Button>
          )
        }
      />

      <PageCardBody>
        {formData ? (
          <AccountingPeriodForm values={formData} onChange={handleChange} years={yearOptions} />
        ) : (
          <AccountingPeriodList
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
