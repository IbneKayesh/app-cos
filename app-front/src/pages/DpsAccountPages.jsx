import Button from '../components/Button.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import DataTable from '../components/DataTable.jsx';
import FormFields from '../components/FormFields.jsx';
import Modal from '../components/Modal.jsx';
import Dropdown from '../components/Dropdown.jsx';
import PageCard, { PageCardBody, PageCardHeader } from '../components/PageCard.jsx';
import dpsAccountsModel from '../models/dps-accounts.json';
import { useResourcePage } from '../lib/useResourcePage.js';

const config = dpsAccountsModel;

export default function DpsAccountPages() {
  const resource = useResourcePage(config);

  return (
    <section className="page">
      <PageCard>
        <PageCardHeader
          title={config.title}
          subtitle={config.subtitle}
          actions={
            <Button size="sm" onClick={resource.openCreate}>
              + New DPS
            </Button>
          }
        />

        <PageCardBody padded={false}>
          {(config.filters || []).length > 0 && (
            <div className="table-filters">
              {(config.filters || []).map((filter) => (
                <Dropdown
                  key={filter.name}
                  value={resource.filters[filter.name] || ''}
                  placeholder={`${filter.label}: All`}
                  options={filter.options}
                  onChange={(event) => {
                    resource.setFilters((current) => ({
                      ...current,
                      [filter.name]: event.target.value,
                    }));
                  }}
                />
              ))}
            </div>
          )}

          {resource.error && (
            <div className="page-alert">
              <div className="alert alert-danger">{resource.error}</div>
            </div>
          )}

          <DataTable
            columns={config.columns}
            rows={resource.rows}
            loading={resource.loading}
            emptyText="No DPS accounts found"
            searchPlaceholder="Search account no..."
            exportFileName="dps-accounts"
            renderActions={(row) => (
              <>
                <button type="button" className="link-btn" onClick={() => resource.openEdit(row)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="link-btn danger"
                  onClick={() => resource.handleDelete(row)}
                >
                  Delete
                </button>
              </>
            )}
          />
        </PageCardBody>
      </PageCard>

      {resource.editing && (
        <Modal
          title={`${resource.editing.id ? 'Edit' : 'New'} DPS Account`}
          label="DPS account form"
          size="lg"
          onClose={resource.closeModal}
          onSubmit={resource.handleSubmit}
          footer={
            <>
              <Button variant="secondary" onClick={resource.closeModal}>
                Cancel
              </Button>
              <Button type="submit" disabled={resource.saving}>
                {resource.saving
                  ? 'Saving...'
                  : resource.editing.id
                    ? 'Save changes'
                    : 'Create'}
              </Button>
            </>
          }
        >
          {resource.formError && <div className="alert alert-danger">{resource.formError}</div>}
          <FormFields
            fields={config.fields}
            values={resource.values}
            editing={resource.editing}
            optionsFor={resource.optionsFor}
            onChange={(name, value) =>
              resource.setValues((current) => ({ ...current, [name]: value }))
            }
          />
        </Modal>
      )}

      <ConfirmDialog
        open={Boolean(resource.confirming)}
        title={`Delete ${resource.singular.toLowerCase()}`}
        message={`Delete "${resource.deleteLabel}"? This cannot be undone.`}
        confirmLabel="Delete"
        loading={resource.deleting}
        onConfirm={resource.confirmDelete}
        onCancel={resource.cancelDelete}
      />
    </section>
  );
}
