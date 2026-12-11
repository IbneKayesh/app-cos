import Button from '@/components/Button.jsx';
import { IconCheck, IconArrowLeft, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import { useProduct } from '@/hooks/useProduct.js';
import config from '@/models/products.json';
import ProductForm from './ProductForm.jsx';
import ProductList from './ProductList.jsx';

export default function ProductPage() {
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
  } = useProduct();

  return (
    <PageCard>
      <PageCardHeader
        title={editing ? (editing.id ? 'Edit Product' : 'New Product') : config.title}
        subtitle={editing ? 'Update the product' : config.subtitle}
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
              New product
            </Button>
          )
        }
      />

      <PageCardBody>
        {editing ? (
          <ProductForm values={values} onChange={changeField} />
        ) : (
          <ProductList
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
