import Button from '@/components/Button.jsx';
import { IconCheck, IconArrowLeft, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import { useChartOfAccount } from '@/hooks/useChartOfAccount.js';
import config from '@/models/chart-of-accounts.json';
import ChartOfAccountForm from './ChartOfAccountForm.jsx';
import ChartOfAccountList from './ChartOfAccountList.jsx';

export default function ChartOfAccountPage() {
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
  } = useChartOfAccount();

  return (
    <PageCard>
      <PageCardHeader
        title={formData ? (formData.id ? 'Edit Account' : 'New Account') : config.title}
        subtitle={formData ? 'Update the ledger account' : config.subtitle}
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
              New account
            </Button>
          )
        }
      />

      <PageCardBody>
        {formData ? (
          <ChartOfAccountForm values={formData} onChange={handleChange} />
        ) : (
          <ChartOfAccountList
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
