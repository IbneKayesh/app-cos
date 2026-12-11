import Button from '@/components/Button.jsx';
import { IconCheck, IconArrowLeft, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import { useExpenseCategory } from '@/hooks/useExpenseCategory.js';
import config from '@/models/expense-categories.json';
import ExpenseCategoryForm from './ExpenseCategoryForm.jsx';
import ExpenseCategoryList from './ExpenseCategoryList.jsx';

export default function ExpenseCategoryPage() {
  const {
    rows,
    loading,
    ledgerOptions,
    partyOptions,
    editing,
    values,
    saving,
    openCreate,
    openEdit,
    closeModal,
    changeField,
    handleSubmit,
    handleDelete,
  } = useExpenseCategory();

  return (
    <PageCard>
      <PageCardHeader
        title={
          editing
            ? editing.id
              ? 'Edit Expense Category'
              : 'New Expense Category'
            : config.title
        }
        subtitle={editing ? 'Map the category to a ledger and sub-ledger' : config.subtitle}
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
              New category
            </Button>
          )
        }
      />

      <PageCardBody>
        {editing ? (
          <ExpenseCategoryForm
            values={values}
            onChange={changeField}
            ledgers={ledgerOptions}
            parties={partyOptions}
          />
        ) : (
          <ExpenseCategoryList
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
