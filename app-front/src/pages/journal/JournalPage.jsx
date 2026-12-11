import Button from '@/components/Button.jsx';
import { IconPlus } from '@/icons/index.jsx';
import PageCard, { PageCardBody, PageCardHeader } from '@/components/PageCard.jsx';
import { useJournal } from '@/hooks/useJournal.js';
import JournalDetail from './JournalDetail.jsx';
import JournalForm from './JournalForm.jsx';
import JournalList from './JournalList.jsx';

export default function JournalPage() {
  const journal = useJournal();

  return (
    <>
      <PageCard>
        <PageCardHeader
          title="Journals"
          subtitle="Double-entry vouchers posted to the ledger"
          actions={
            <Button size="sm" icon={<IconPlus />} onClick={journal.handleCreate}>
              New journal
            </Button>
          }
        />

        <PageCardBody>
          <JournalList
            rows={journal.listData}
            loading={journal.isBusy}
            onRowClick={journal.openDetail}
          />
        </PageCardBody>
      </PageCard>

      {journal.detail && <JournalDetail journal={journal} />}
      {journal.formData && <JournalForm journal={journal} />}
    </>
  );
}
