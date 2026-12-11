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
  } = useProduct();

  return (
    <PageCard>
      <PageCardHeader
        title={formData ? (formData.id ? 'Edit Product' : 'New Product') : config.title}
        subtitle={formData ? 'Update the product' : config.subtitle}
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
              New product
            </Button>
          )
        }
      />

      <PageCardBody>
        {formData ? (
          <ProductForm values={formData} onChange={handleChange} />
        ) : (
          <ProductList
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
