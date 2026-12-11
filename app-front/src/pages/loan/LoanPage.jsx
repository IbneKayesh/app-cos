import Button from '@/components/Button.jsx';
import { IconCheck, IconArrowLeft, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import { useLoan } from '@/hooks/useLoan.js';
import config from '@/models/loans.json';
import LoanForm from './LoanForm.jsx';
import LoanList from './LoanList.jsx';
import LoanActionDialog from './LoanActionDialog.jsx';
import LoanScheduleDialog from './LoanScheduleDialog.jsx';

export default function LoanPage() {
  const loan = useLoan();

  return (
    <PageCard>
      <PageCardHeader
        title={
          loan.editing
            ? loan.editing.id
              ? 'Edit Loan'
              : 'New Loan Application'
            : config.title
        }
        subtitle={loan.editing ? 'Update the loan application' : config.subtitle}
        actions={
          loan.editing ? (
            <Button
              variant="secondary"
              size="sm"
              icon={<IconArrowLeft />}
              onClick={loan.closeModal}
            >
              Back to list
            </Button>
          ) : (
            <Button size="sm" icon={<IconPlus />} onClick={loan.openCreate}>
              New loan
            </Button>
          )
        }
      />

      <PageCardBody>
        {loan.editing ? (
          <LoanForm
            values={loan.values}
            onChange={loan.changeField}
            branches={loan.branchOptions}
            memberAccounts={loan.memberAccountOptions}
            parties={loan.partyOptions}
            ledgers={loan.ledgerOptions}
          />
        ) : (
          <LoanList
            rows={loan.rows}
            loading={loan.loading}
            onEdit={loan.openEdit}
            onDelete={loan.handleDelete}
            onApprove={loan.approve}
            onAction={loan.openAction}
            onSchedule={loan.openSchedule}
          />
        )}
      </PageCardBody>

      {loan.editing && (
        <PageCardFooter
          right={
            <>
              <Button variant="secondary" onClick={loan.closeModal}>
                Cancel
              </Button>
              <Button icon={<IconCheck />} onClick={loan.handleSubmit} disabled={loan.saving}>
                {loan.saving ? 'Saving...' : loan.editing.id ? 'Save changes' : 'Create'}
              </Button>
            </>
          }
        />
      )}

      {loan.action && (
        <LoanActionDialog
          action={loan.action}
          values={loan.actionValues}
          cashAccounts={loan.cashAccounts}
          saving={loan.actionSaving}
          onChange={loan.changeAction}
          onSubmit={loan.submitAction}
          onClose={loan.closeAction}
        />
      )}

      {loan.scheduleLoan && (
        <LoanScheduleDialog
          loan={loan.scheduleLoan}
          schedules={loan.schedules}
          loading={loan.scheduleLoading}
          onClose={loan.closeSchedule}
        />
      )}
    </PageCard>
  );
}
