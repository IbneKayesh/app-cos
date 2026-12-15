import Button from '@/components/Button.jsx';
import { IconSearch } from '@/icons/index.jsx';
import PageCard, { PageCardBody, PageCardHeader } from '@/components/PageCard.jsx';
import { useJLReports } from '@/hooks/useJLReports.js';
import SglBalanceList from './SglBalanceList.jsx';

/** Sub-ledger balance report: each party with debit, credit and balance. */
export default function JLReportsPage() {
  const { listData, isBusy, reload } = useJLReports();

  return (
    <PageCard>
      <PageCardHeader
        title="Sub-Ledger Balance"
        subtitle="Party balances from posted journal entries"
        actions={
          <Button size="sm" icon={<IconSearch />} onClick={reload} disabled={isBusy}>
            {isBusy ? 'Loading...' : 'Refresh'}
          </Button>
        }
      />
      <PageCardBody>
        <SglBalanceList rows={listData} loading={isBusy} />
      </PageCardBody>
    </PageCard>
  );
}
