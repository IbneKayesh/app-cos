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
    rows,
    loading,
    error,
    yearOptions,
    editing,
    values,
    saving,
    openCreate,
    openEdit,
    closeModal,
    changeField,
    handleSubmit,
    handleDelete,
  } = useAccountingPeriod();

  return (
    <PageCard>
      <PageCardHeader
        title={editing ? (editing.id ? 'Edit Accounting Period' : 'New Accounting Period') : config.title}
        subtitle={editing ? 'Update the accounting period' : config.subtitle}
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
              New period
            </Button>
          )
        }
      />

      <PageCardBody>
        {editing ? (
          <AccountingPeriodForm values={values} onChange={changeField} years={yearOptions} />
        ) : (
          <AccountingPeriodList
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
