import Button from '@/components/Button.jsx';
import { IconCheck, IconArrowLeft, IconPlus } from '@/icons/index.jsx';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import { useParty } from '@/hooks/useParty.js';
import config from '@/models/parties.json';
import PartyForm from './PartyForm.jsx';
import PartyList from './PartyList.jsx';

export default function PartyPage() {
  const {
    rows,
    loading,
    ledgerOptions,
    branchOptions,
    editing,
    values,
    saving,
    openCreate,
    openEdit,
    closeModal,
    changeField,
    handleSubmit,
    handleDelete,
  } = useParty();

  return (
    <PageCard>
      <PageCardHeader
        title={editing ? (editing.id ? 'Edit Party' : 'New Party') : config.title}
        subtitle={editing ? 'Update the sub-ledger party' : config.subtitle}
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
              New party
            </Button>
          )
        }
      />

      <PageCardBody>
        {editing ? (
          <PartyForm
            values={values}
            onChange={changeField}
            ledgers={ledgerOptions}
            branches={branchOptions}
          />
        ) : (
          <PartyList
            rows={rows}
            loading={loading}
            onEdit={openEdit}
            onDelete={handleDelete}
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
    </PageCard>
  );
}
