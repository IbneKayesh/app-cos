import Button from '@/components/Button.jsx';
import { IconCheck, IconArrowLeft, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import { useLoan } from '@/hooks/useLoan.js';
import LoanForm from './LoanForm.jsx';
import LoanList from './LoanList.jsx';
import LoanActionDialog from './LoanActionDialog.jsx';
import LoanScheduleDialog from './LoanScheduleDialog.jsx';

export default function LoanPage() {
  const loan = useLoan();
  const { pgView, pgName, isBusy, error, listData, formData } = loan;

  return (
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
              onClick={loan.handleClose}
            >
              Back to list
            </Button>
          ) : (
            <Button size="sm" icon={<IconPlus />} onClick={loan.handleCreate}>
              New loan
            </Button>
          )
        }
      />

      <PageCardBody>
        {pgView === "form" ? (
          <LoanForm
            values={loan.formData}
            onChange={loan.handleChange}
            branches={loan.branchOptions}
            members={loan.memberOptions}
            products={loan.productOptions}
            savingsAccounts={loan.savingsAccounts}
          />
        ) : (
          <LoanList
            rows={loan.listData}
            loading={loan.isBusy}
            onEdit={loan.handleEdit}
            onDelete={loan.handleDelete}
            onApprove={loan.approve}
            onReject={loan.reject}
            onAction={loan.openAction}
            onSchedule={loan.openSchedule}
          />
        )}
      </PageCardBody>

      {pgView === "form" && (
        <PageCardFooter
          right={
            <>
              <Button variant="secondary" onClick={loan.handleClose}>
                Cancel
              </Button>
              <Button icon={<IconCheck />} onClick={loan.handleSubmit} disabled={loan.isBusy}>
                {loan.isBusy ? 'Saving...' : loan.formData.id ? 'Save changes' : 'Create'}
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
