import { useState } from "react";
import Button from "@/components/Button.jsx";
import { IconEdit, IconTrash } from "@/icons/index.jsx";
import DataTable from "@/components/DataTable.jsx";

/** Table view of the product list; data and actions come from ProductPage. */
export default function ProductList({ rows, loading, onEdit, onDelete }) {
  const tbColumns = [
    { key: "chart_of_accounts_name", label: "Chart of Accounts" },
    { key: "society_name", label: "Society" },
    { key: "product_code", label: "Code" },
    { key: "name_en", label: "Product" },
    { key: "product_category", label: "Category" },
    { key: "description", label: "Description" },
    { key: "status", label: "Status", badge: true },
    {
      key: "#",
      label: "Action",
      className: "actions-col",
      sortable: false,
      body: (row) => (
        <>
          <Button
            variant="link"
            size="sm"
            icon={<IconEdit />}
            onClick={() => onEdit(row)}
          >
            Edit
          </Button>
          <Button
            variant="link"
            size="sm"
            className="danger"
            icon={<IconTrash />}
            onClick={() => onDelete(row)}
          >
            Delete
          </Button>
        </>
      ),
    },
  ];

  return (
    <DataTable
      columns={tbColumns}
      rows={rows}
      loading={loading}
      emptyText="No products found"
      searchPlaceholder={"Search here..."}
      exportFileName="products"
    />
  );
}
