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
    listData,
    isBusy,
    ledgerOptions,
    branchOptions,
    formData,
    handleCreate,
    handleEdit,
    handleClose,
    handleChange,
    handleSubmit,
    handleDelete,
  } = useParty();

  return (
    <PageCard>
      <PageCardHeader
        title={formData ? (formData.id ? 'Edit Party' : 'New Party') : config.title}
        subtitle={formData ? 'Update the sub-ledger party' : config.subtitle}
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
              New party
            </Button>
          )
        }
      />

      <PageCardBody>
        {formData ? (
          <PartyForm
            values={formData}
            onChange={handleChange}
            ledgers={ledgerOptions}
            branches={branchOptions}
          />
        ) : (
          <PartyList
            rows={listData}
            loading={isBusy}
            onEdit={handleEdit}
            onDelete={handleDelete}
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
    </PageCard>
  );
}
