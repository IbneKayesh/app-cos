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
    listData,
    isBusy,
    ledgerOptions,
    formData,
    handleCreate,
    handleEdit,
    handleClose,
    handleChange,
    handleSubmit,
    handleDelete,
  } = useExpenseCategory();

  return (
    <PageCard>
      <PageCardHeader
        title={
          formData
            ? formData.id
              ? 'Edit Expense Category'
              : 'New Expense Category'
            : config.title
        }
        subtitle={formData ? 'Map the category to an expense ledger' : config.subtitle}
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
              New category
            </Button>
          )
        }
      />

      <PageCardBody>
        {formData ? (
          <ExpenseCategoryForm
            values={formData}
            onChange={handleChange}
            ledgers={ledgerOptions}
          />
        ) : (
          <ExpenseCategoryList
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
