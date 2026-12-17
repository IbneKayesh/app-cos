import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';
import Button from '@/components/Button.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import InputCalendar from '@/components/InputCalendar.jsx';
import InputNumber from '@/components/InputNumber.jsx';
import InputText from '@/components/InputText.jsx';
import Modal from '@/components/Modal.jsx';
import { IconCheck, IconPlus } from '@/icons/index.jsx';
import { formatMoney } from '@/lib/format.js';

const JOURNAL_TYPES = [
  { value: 'Receipt', label: 'Receipt' },
  { value: 'Payment', label: 'Payment' },
  { value: 'Journal', label: 'Journal' },
  { value: 'Contra', label: 'Contra' },
];

const SOURCE_TYPES = [
  { value: 'Savings', label: 'Savings' },
  { value: 'DPS', label: 'DPS' },
  { value: 'FDR', label: 'FDR' },
  { value: 'Loan', label: 'Loan' },
  { value: 'Member Accounts', label: 'Member Accounts' },
  { value: 'Manual', label: 'Manual' },
];

/** Modal formData for posting a balanced journal entry with dynamic lines. */
export default function JournalForm({ journal }) {
  const {
    formData,
    lines,
    totals,
    balanced,
    options,
    optionsError,
    formError,
    isBusy,
    updateForm,
    updateLine,
    addLine,
    removeLine,
    handleSubmit,
    handleClose,
  } = journal;

  return (
    <Modal
      title="New journal entry"
      label="New journal entry"
      size="lg"
      onClose={handleClose}
      onSubmit={handleSubmit}
      footer={
        <>
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button icon={<IconCheck />} onClick={handleSubmit} disabled={isBusy || !balanced}>
            {isBusy ? 'Posting...' : 'Post entry'}
          </Button>
        </>
      }
    >
      <FormGrid>
        <Dropdown
          label="Branch"
          required
          value={formData.branch_id}
          options={options.branches}
          onChange={(event) => updateForm('branch_id', event.target.value)}
          optionValue="id"
          optionLabel="name_en"
          optionGrid="branch_code:No,name_en:Name"
        />
        <InputText
          label="Journal No (auto)"
          disabled
          value={formData.journal_no}
          placeholder="Auto-generated"
        />
        <InputCalendar
          label="Date"
          required
          value={formData.journal_date}
          onChange={(event) => updateForm('journal_date', event.target.value)}
        />
        <Dropdown
          label="Journal Type"
          required
          value={formData.journal_type}
          options={JOURNAL_TYPES}
          onChange={(event) => updateForm('journal_type', event.target.value)}
        />
        <Dropdown
          label="Financial Year"
          required
          value={formData.financial_year_id}
          options={options.years}
          onChange={(event) => updateForm('financial_year_id', event.target.value)}
          optionValue="id"
          optionLabel="year_name"
          optionGrid="year_name:Year"
        />
        <Dropdown
          label="Accounting Period"
          required
          value={formData.accounting_period_id}
          options={options.periods}
          onChange={(event) => updateForm('accounting_period_id', event.target.value)}
          optionValue="id"
          optionLabel="period_name"
          optionGrid="period_name:Period"
        />
        <Dropdown
          label="Source"
          required
          value={formData.source_type}
          options={SOURCE_TYPES}
          onChange={(event) => updateForm('source_type', event.target.value)}
        />
        <InputText
          label="Narration"
          required
          wide
          value={formData.narration}
          placeholder="What is this voucher for?"
          onChange={(event) => updateForm('narration', event.target.value)}
        />
      </FormGrid>

      <div className="journal-lines">
        <div className="journal-line journal-line-head">
          <span>Account</span>
          <span>Party</span>
          <span>Description</span>
          <span>Debit</span>
          <span>Credit</span>
          <span />
        </div>

        {lines.map((line) => (
          <div className="journal-line" key={line.key}>
            <Dropdown
              value={line.account_id}
              placeholder="Account"
              options={options.accounts}
              onChange={(event) => updateLine(line.key, 'account_id', event.target.value)}
              optionValue="id"
              optionLabel="name_en"
              optionGrid="account_code:No,name_en:Name"
            />
            <Dropdown
              value={line.party_id}
              placeholder="Party"
              options={options.parties}
              onChange={(event) => updateLine(line.key, 'party_id', event.target.value)}
              optionValue="id"
              optionLabel="party_name"
              optionGrid="party_name:Party"
            />
            <InputText
              value={line.description}
              placeholder="Description"
              onChange={(event) => updateLine(line.key, 'description', event.target.value)}
            />
            <InputNumber
              step="any"
              min="0"
              value={line.debit}
              placeholder="0.00"
              onChange={(event) => updateLine(line.key, 'debit', event.target.value)}
            />
            <InputNumber
              step="any"
              min="0"
              value={line.credit}
              placeholder="0.00"
              onChange={(event) => updateLine(line.key, 'credit', event.target.value)}
            />
            <button
              type="button"
              className="line-remove"
              aria-label="Remove line"
              disabled={lines.length <= 2}
              onClick={() => removeLine(line.key)}
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <div className="journal-totals">
        <span>
          Debit: <strong>{formatMoney(totals.debit)}</strong>
        </span>
        <span>
          Credit: <strong>{formatMoney(totals.credit)}</strong>
        </span>
        <span className={balanced ? 'badge badge-success' : 'badge badge-danger'}>
          {balanced ? 'Balanced' : 'Not balanced'}
        </span>
        <Button variant="secondary" size="sm" icon={<IconPlus />} onClick={addLine}>
          Add line
        </Button>
      </div>
    </Modal>
  );
}
