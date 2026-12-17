import Button from '@/components/Button.jsx';
import { IconPlus } from '@/icons/index.jsx';
import PageCard, { PageCardBody, PageCardHeader } from '@/components/PageCard.jsx';
import { useJournal } from '@/hooks/useJournal.js';
import JournalDetail from './JournalDetail.jsx';
import JournalForm from './JournalForm.jsx';
import JournalList from './JournalList.jsx';

export default function JournalPage() {
  const journal = useJournal();
  const { pgView, pgName, isBusy, error, listData, formData } = journal;

  return (
    <>
      <PageCard>
        <PageCardHeader
          title={pgName.title}
          subtitle={pgName.subtitle}
          actions={
            pgView === "form" ? (
              <Button variant="secondary" size="sm" onClick={journal.handleClose}>
                Back to list
              </Button>
            ) : (
              <Button size="sm" icon={<IconPlus />} onClick={journal.handleCreate}>
                New journal
              </Button>
            )
          }
        />

        {pgView === "form" ? (
          <JournalForm journal={journal} />
        ) : (
          <PageCardBody>
            <JournalList
              rows={listData}
              loading={isBusy}
              onRowClick={journal.openDetail}
            />
          </PageCardBody>
        )}
      </PageCard>

      {pgView !== "form" && journal.detail && <JournalDetail journal={journal} />}
    </>
  );
}
