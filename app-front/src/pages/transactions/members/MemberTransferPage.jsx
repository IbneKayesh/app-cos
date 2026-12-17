import Button from '@/components/Button.jsx';
import { IconArrowLeft, IconCheck, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import { useMemberTransfer } from '@/hooks/useMemberTransfer.js';
import MemberTransferForm from './MemberTransferForm.jsx';
import MemberTransferList from './MemberTransferList.jsx';
import MemberTransferView from './MemberTransferView.jsx';

/** Savings transfer between one member and another. */
export default function MemberTransferPage() {
  const transfer = useMemberTransfer();
  const { pgView, pgName, isBusy, error, listData, formData } = transfer;

  return (
    <>
      <PageCard>
        <PageCardHeader
          title={pgName.title}
          subtitle={pgName.subtitle}
          actions={
            pgView === "form" ? (
              <Button
                variant="secondary"
                size="sm"
                icon={<IconArrowLeft />}
                onClick={transfer.handleClose}
              >
                Back to list
              </Button>
            ) : (
              <Button size="sm" icon={<IconPlus />} onClick={transfer.handleCreate}>
                New member transfer
              </Button>
            )
          }
        />

        <PageCardBody>
          {pgView === "form" ? (
            <MemberTransferForm
              values={formData}
              onChange={transfer.handleChange}
              accounts={transfer.accounts}
            />
          ) : (
            <MemberTransferList
              rows={transfer.listData}
              loading={transfer.isBusy}
              onRowClick={(row) => transfer.openEntry(row.id)}
            />
          )}
        </PageCardBody>

        {pgView === "form" && (
          <PageCardFooter
            right={
              <>
                <Button variant="secondary" onClick={transfer.handleClose}>
                  Cancel
                </Button>
                <Button icon={<IconCheck />} onClick={transfer.handleSubmit} disabled={transfer.isBusy}>
                  {transfer.isBusy ? 'Posting...' : 'Post transfer'}
                </Button>
              </>
            }
          />
        )}
      </PageCard>

      {transfer.selected && (
        <MemberTransferView
          entry={transfer.selected}
          onClose={transfer.closeEntry}
        />
      )}
    </>
  );
}
