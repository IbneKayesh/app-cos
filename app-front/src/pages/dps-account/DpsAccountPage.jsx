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
    rows,
    loading,
    error,
    memberAccountOptions,
    partyOptions,
    ledgerOptions,
    editing,
    values,
    saving,
    openCreate,
    openEdit,
    closeModal,
    changeField,
    handleSubmit,
    handleDelete,
  } = useDpsAccount();

  const [schedulesFor, setSchedulesFor] = useState(null);

  return (
    <PageCard>
      <PageCardHeader
        title={editing ? (editing.id ? 'Edit DPS Account' : 'New DPS Account') : config.title}
        subtitle={editing ? 'Update the DPS account' : config.subtitle}
        actions={
          editing ? (
            <Button
              variant="secondary"
              size="sm"
              icon={<IconArrowLeft />}
              onClick={closeModal}
            >
              Back to list
            </Button>
          ) : (
            <Button size="sm" icon={<IconPlus />} onClick={openCreate}>
              New DPS
            </Button>
          )
        }
      />

      <PageCardBody>
        {editing ? (
          <DpsAccountForm
            values={values}
            onChange={changeField}
            memberAccounts={memberAccountOptions}
            parties={partyOptions}
            ledgers={ledgerOptions}
          />
        ) : (
          <DpsAccountList
            rows={rows}
            loading={loading}
            onEdit={openEdit}
            onDelete={handleDelete}
            onSchedules={setSchedulesFor}
          />
        )}
      </PageCardBody>

      {editing && (
        <PageCardFooter
          right={
            <>
              <Button variant="secondary" onClick={closeModal}>
                Cancel
              </Button>
              <Button icon={<IconCheck />} onClick={handleSubmit} disabled={saving}>
                {saving ? 'Saving...' : editing.id ? 'Save changes' : 'Create'}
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
