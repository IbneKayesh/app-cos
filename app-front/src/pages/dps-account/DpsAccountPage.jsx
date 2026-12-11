import { useState } from 'react';
import Button from '@/components/Button.jsx';
import { IconCheck, IconArrowLeft, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import { useDpsAccount } from '@/hooks/useDpsAccount.js';
import config from '@/models/dps-accounts.json';
import DpsAccountForm from './DpsAccountForm.jsx';
import DpsAccountList from './DpsAccountList.jsx';
import DpsAccountSchedule from './DpsAccountSchedule.jsx';

export default function DpsAccountPage() {
  const {
    listData,
    isBusy,
    error,
    memberAccountOptions,
    partyOptions,
    ledgerOptions,
    formData,
    handleCreate,
    handleEdit,
    handleClose,
    handleChange,
    handleSubmit,
    handleDelete,
  } = useDpsAccount();

  const [schedulesFor, setSchedulesFor] = useState(null);

  return (
    <PageCard>
      <PageCardHeader
        title={formData ? (formData.id ? 'Edit DPS Account' : 'New DPS Account') : config.title}
        subtitle={formData ? 'Update the DPS account' : config.subtitle}
        actions={
          formData ? (
            <Button
              variant="secondary"
              size="sm"
              icon={<IconArrowLeft />}
              onClick={handleClose}
            >
              Back to list
            </Button>
          ) : (
            <Button size="sm" icon={<IconPlus />} onClick={handleCreate}>
              New DPS
            </Button>
          )
        }
      />

      <PageCardBody>
        {formData ? (
          <DpsAccountForm
            values={formData}
            onChange={handleChange}
            memberAccounts={memberAccountOptions}
            parties={partyOptions}
            ledgers={ledgerOptions}
          />
        ) : (
          <DpsAccountList
            rows={listData}
            loading={isBusy}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onSchedules={setSchedulesFor}
          />
        )}
      </PageCardBody>

      {formData && (
        <PageCardFooter
          right={
            <>
              <Button variant="secondary" onClick={handleClose}>
                Cancel
              </Button>
              <Button icon={<IconCheck />} onClick={handleSubmit} disabled={isBusy}>
                {isBusy ? 'Saving...' : formData.id ? 'Save changes' : 'Create'}
              </Button>
            </>
          }
        />
      )}

      {schedulesFor && (
        <DpsAccountSchedule account={schedulesFor} onClose={() => setSchedulesFor(null)} />
      )}
    </PageCard>
  );
}
