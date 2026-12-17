import Button from '@/components/Button.jsx';
import { IconSearch } from '@/icons/index.jsx';
import PageCard, { PageCardBody, PageCardHeader } from '@/components/PageCard.jsx';
import { useJLReports } from '@/hooks/useReports.js';
import SglBalanceList from './SglBalanceList.jsx';

/** Sub-ledger balance report: each party with debit, credit and balance. */
export default function JLReportsPage() {
  const { pgView, pgName, isBusy, error, listData, formData, reload } = useJLReports();

  return (
    <PageCard>
      <PageCardHeader
        title={pgName.title}
        subtitle={pgName.subtitle}
        actions={
          <Button size="sm" icon={<IconSearch />} onClick={reload} disabled={isBusy}>
            {isBusy ? 'Loading...' : 'Refresh'}
          </Button>
        }
      />
      {pgView === "form" ? (
        <PageCardBody />
      ) : (
      <PageCardBody>
        <SglBalanceList rows={listData} loading={isBusy} />
      </PageCardBody>
      )}
    </PageCard>
  );
}
