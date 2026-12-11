import { useState } from 'react';
import Button from '@/components/Button.jsx';
import { IconEdit, IconTrash } from '@/icons/index.jsx';
import DataTable from '@/components/DataTable.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import config from '@/models/products.json';

const CATEGORY_FILTER = (config.filters || []).find(
  (filter) => filter.name === 'product_category',
);

/** Table view of the product list; data and actions come from ProductPage. */
export default function ProductList({ rows, loading, onEdit, onDelete }) {
  const [category, setCategory] = useState('');
  const visibleRows = category
    ? rows.filter((row) => row.product_category === category)
    : rows;

  return (
    <>
      {CATEGORY_FILTER && (
        <div className="table-filters">
          <Dropdown
            className="input-auto"
            value={category}
            placeholder={`${CATEGORY_FILTER.label}: All`}
            options={CATEGORY_FILTER.options}
            onChange={(event) => setCategory(event.target.value)}
          />
        </div>
      )}

      <DataTable
        columns={config.columns}
        rows={visibleRows}
        loading={loading}
        emptyText="No products found"
        searchPlaceholder={config.searchPlaceholder}
        exportFileName="products"
        renderActions={(row) => (
          <>
            <Button variant="ghost" size="sm" className="link-btn" icon={<IconEdit />} onClick={() => onEdit(row)}>
              Edit
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="link-btn danger"
              icon={<IconTrash />}
              onClick={() => onDelete(row)}
            >
              Delete
            </Button>
          </>
        )}
      />
    </>
  );
}
