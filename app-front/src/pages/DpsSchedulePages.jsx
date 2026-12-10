import DataTable from '../components/DataTable.jsx';
import Dropdown from '../components/Dropdown.jsx';
import PageCard, { PageCardBody, PageCardHeader } from '../components/PageCard.jsx';
import dpsSchedulesModel from '../models/dps-schedules.json';
import { useResourcePage } from '../lib/useResourcePage.js';

const config = dpsSchedulesModel;

export default function DpsSchedulePages() {
  const resource = useResourcePage(config);

  return (
    <section className="page">
      <PageCard>
        <PageCardHeader title={config.title} subtitle={config.subtitle} />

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
            emptyText="No installments found"
            searchPlaceholder="Search..."
            exportFileName="dps-schedules"
          />
        </PageCardBody>
      </PageCard>
    </section>
  );
}
