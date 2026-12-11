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
  } = useChartOfAccount();

  return (
    <PageCard>
      <PageCardHeader
        title={editing ? (editing.id ? 'Edit Account' : 'New Account') : config.title}
        subtitle={editing ? 'Update the ledger account' : config.subtitle}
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
              New account
            </Button>
          )
        }
      />

      <PageCardBody>
        {editing ? (
          <ChartOfAccountForm values={values} onChange={changeField} />
        ) : (
          <ChartOfAccountList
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
