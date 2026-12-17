import { useState } from 'react';
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from '@/components/PageCard.jsx';
import BarChart from '@/components/BarChart.jsx';
import Button from '@/components/Button.jsx';
import DataTable from '@/components/DataTable.jsx';
import DonutChart from '@/components/DonutChart.jsx';
import Drawer from '@/components/Drawer.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';
import LineChart from '@/components/LineChart.jsx';
import ProgressBar from '@/components/ProgressBar.jsx';
import { formatNumber } from '@/components/chartUtils.js';
import InputCalendar from '@/components/InputCalendar.jsx';
import InputCheckbox from '@/components/InputCheckbox.jsx';
import InputDate from '@/components/InputDate.jsx';
import InputFile from '@/components/InputFile.jsx';
import InputNumber from '@/components/InputNumber.jsx';
import InputOptions from '@/components/InputOptions.jsx';
import InputPassword from '@/components/InputPassword.jsx';
import InputSlider from '@/components/InputSlider.jsx';
import InputSwitch from '@/components/InputSwitch.jsx';
import InputText from '@/components/InputText.jsx';
import InputTextArea from '@/components/InputTextArea.jsx';
import InputTime from '@/components/InputTime.jsx';
import Modal from '@/components/Modal.jsx';
import MultiSelect from '@/components/MultiSelect.jsx';
import PictureCard from '@/components/PictureCard.jsx';
import PieChart from '@/components/PieChart.jsx';
import StatCard from '@/components/StatCard.jsx';
import { useToast } from '@/context/Toast.jsx';
import { useConfirm } from '@/context/ConfirmDialog.jsx';
import {
  IconChart,
  IconCheck,
  IconDownload,
  IconEdit,
  IconInfo,
  IconMoney,
  IconPlus,
  IconTrash,
  IconUsers,
  IconWarning,
} from '@/icons/index.jsx';

const BRANCH_OPTIONS = [
  { value: 'main', label: 'Main Branch' },
  { value: 'north', label: 'North Branch' },
  { value: 'south', label: 'South Branch' },
];

const MONTHLY_COLLECTION = [
  { label: 'Jan', value: 420000 },
  { label: 'Feb', value: 510000 },
  { label: 'Mar', value: 480000 },
  { label: 'Apr', value: 620000 },
  { label: 'May', value: 575000 },
  { label: 'Jun', value: 640000 },
];

const DEPOSIT_GROWTH = [
  { label: 'Jan', value: 6800000 },
  { label: 'Feb', value: 7050000 },
  { label: 'Mar', value: 7120000 },
  { label: 'Apr', value: 7480000 },
  { label: 'May', value: 7910000 },
  { label: 'Jun', value: 8180000 },
  { label: 'Jul', value: 8450000 },
];

const TOP_BRANCHES = [
  { label: 'Main Branch', value: 2400000 },
  { label: 'North Branch', value: 1900000 },
  { label: 'South Branch', value: 1450000 },
  { label: 'East Branch', value: 900000 },
];

const RECENT_TRANSACTIONS = [
  { name: 'Karim Ahmed', detail: 'Savings deposit · M-1001', amount: 5000, time: '10:24', isIn: true },
  { name: 'Fatima Begum', detail: 'Loan installment · L-2043', amount: 3200, time: '09:58', isIn: true },
  { name: 'Rahim Uddin', detail: 'Cash withdrawal · M-1003', amount: 1500, time: '09:30', isIn: false },
  { name: 'Nasrin Akter', detail: 'DPS installment · D-118', amount: 2000, time: 'Yesterday', isIn: true },
  { name: 'Jamil Hossain', detail: 'Expense · Office rent', amount: 12000, time: 'Yesterday', isIn: false },
];

const LOAN_BY_TYPE = [
  { label: 'General', value: 1750000 },
  { label: 'House', value: 820000 },
  { label: 'Business', value: 550000 },
];

const ACCOUNT_SHARE = [
  { label: 'Savings', value: 840 },
  { label: 'DPS', value: 265 },
  { label: 'Loan', value: 190 },
  { label: 'FDR', value: 45 },
];

const compactMoney = (value) => {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}m`;
  if (value >= 1000) return `${(value / 1000).toFixed(0)}k`;
  return String(value);
};

const SAMPLE_ROWS = [
  { id: 1, member_no: 'M-1001', name_en: 'Karim Ahmed', amount: 5000, joined: '2024-01-15', status: 'Active' },
  { id: 2, member_no: 'M-1002', name_en: 'Fatima Begum', amount: 12500, joined: '2023-11-02', status: 'Active' },
  { id: 3, member_no: 'M-1003', name_en: 'Rahim Uddin', amount: 900, joined: '2024-06-21', status: 'Inactive' },
];

/** Shows every shared component with sample data. */
export default function ExamplePage() {
  const toast = useToast();
  const confirm = useConfirm();

  const [rows, setRows] = useState(SAMPLE_ROWS);
  const [pgView] = useState('list');
  const [isBusy] = useState(false);
  const [pgName] = useState({
    title: 'Example page',
    subtitle: 'Every shared component on one page, with sample data.',
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [drawer, setDrawer] = useState(null);
  const [values, setValues] = useState({
    name_en: 'Karim Ahmed',
    member_no: 'M-1001',
    branch: 'main',
    amount: '5000',
    rate: '7.5',
    opened: '2024-01-15',
    password: 'secret123',
    payment: 'cash',
    active: true,
    note: 'Sample note for the example page.',
    branches: ['main', 'north'],
    openTime: '09:30',
    openedAt: '2024-01-15T09:30',
  });

  const change = (name, value) => setValues((current) => ({ ...current, [name]: value }));
  const onInput = (name) => (event) => change(name, event.target.value);

  const total = rows.reduce((sum, row) => sum + Number(row.amount || 0), 0);

  const columns = [
    {
      key: 'member_no',
      label: 'Member No',
      body: (row) => <strong>{row.member_no}</strong>,
      footer: (all) => `${all.length} member(s)`,
    },
    { key: 'name_en', label: 'Name' },
    {
      key: 'amount',
      label: 'Balance',
      type: 'money',
      align: 'right',
      footer: (all) => all.reduce((sum, row) => sum + Number(row.amount || 0), 0).toLocaleString(),
    },
    { key: 'joined', label: 'Joined', type: 'date' },
    { key: 'status', label: 'Status', badge: true },
    {
      key: '#',
      label: 'Action',
      className: 'actions-col',
      sortable: false,
      body: (row) => (
        <>
          <Button
            variant="link"
            size="sm"
            icon={<IconEdit />}
            onClick={() => toast.success(`Edit ${row.member_no}`)}
          >
            Edit
          </Button>
          <Button
            variant="link"
            size="sm"
            className="danger"
            icon={<IconTrash />}
            onClick={async () => {
              const ok = await confirm({
                title: 'Delete member',
                message: `Delete "${row.name_en}"? This cannot be undone.`,
                confirmLabel: 'Delete',
                icon: <IconTrash />,
              });
              if (!ok) return;
              setRows((current) => current.filter((item) => item.id !== row.id));
              toast.success('Member deleted');
            }}
          >
            Delete
          </Button>
        </>
      ),
    },
  ];

  return (
    <div className="page">
      <PageCard>
        <PageCardHeader
          title={pgName.title}
          subtitle={pgName.subtitle}
          actions={
            <Button icon={<IconPlus />} onClick={() => setModalOpen(true)}>
              Open modal
            </Button>
          }
        />

        {pgView === "form" ? (
          <PageCardBody />
        ) : (
        <PageCardBody>
          <h3>Buttons</h3>
          <div className="button-row">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="info" icon={<IconInfo />}>Info</Button>
            <Button variant="help">Help</Button>
            <Button variant="warning" icon={<IconWarning />}>Warning</Button>
            <Button variant="danger" icon={<IconTrash />}>Danger</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="link">Link</Button>
            <Button variant="secondary" icon={<IconDownload />} disabled>
              Disabled
            </Button>
          </div>
        </PageCardBody>
        )}

        <PageCardFooter
          left={<span className="muted">Page card footer, left side</span>}
          right={
            <Button variant="secondary" icon={<IconCheck />}>
              Save
            </Button>
          }
        />
      </PageCard>

      <PageCard
        title="Dashboard"
        subtitle="Demo data: StatCard, BarChart, LineChart, DonutChart, PieChart and ProgressBar."
      >
        <PageCardBody>
          <div className="dash-stats">
            <StatCard
              label="Total members"
              value={1340}
              icon={<IconUsers />}
              change={4.2}
              hint="vs last month"
            />
            <StatCard
              label="Savings balance"
              value={8450000}
              icon={<IconMoney />}
              tone="info"
              change={2.8}
              hint="vs last month"
            />
            <StatCard
              label="Loan outstanding"
              value={3120000}
              icon={<IconChart />}
              tone="warning"
              change={-1.5}
              hint="vs last month"
            />
            <StatCard
              label="Collection this month"
              value={640000}
              icon={<IconCheck />}
              tone="success"
              change={6.1}
              hint="vs last month"
            />
          </div>

          <div className="dash-grid">
            <div className="dash-panel">
              <h4>Monthly collection</h4>
              <p className="muted">Last six months, in taka</p>
              <BarChart data={MONTHLY_COLLECTION} height={150} formatValue={compactMoney} />
            </div>

            <div className="dash-panel">
              <h4>Loan by type</h4>
              <p className="muted">Outstanding amount</p>
              <DonutChart
                data={LOAN_BY_TYPE}
                size={170}
                centerLabel="Total loan"
                formatValue={compactMoney}
              />
            </div>

            <div className="dash-panel dash-panel-wide">
              <h4>Deposit growth</h4>
              <p className="muted">Total savings balance, last seven months</p>
              <LineChart data={DEPOSIT_GROWTH} height={150} formatValue={compactMoney} />
            </div>

            <div className="dash-panel">
              <h4>Top branches</h4>
              <p className="muted">Collection this month</p>
              <div className="dash-stack">
                {TOP_BRANCHES.map((branch) => (
                  <ProgressBar
                    key={branch.label}
                    label={branch.label}
                    value={branch.value}
                    max={2400000}
                    tone="info"
                    formatValue={compactMoney}
                  />
                ))}
              </div>
            </div>

            <div className="dash-panel">
              <h4>Loan recovery</h4>
              <p className="muted">Portfolio health</p>
              <div className="dash-stack">
                <ProgressBar label="On-time payment" value={82} tone="success" />
                <ProgressBar label="Overdue" value={12} tone="warning" />
                <ProgressBar label="Default" value={6} tone="danger" />
              </div>
            </div>

            <div className="dash-panel">
              <h4>Open accounts</h4>
              <p className="muted">Share by account type</p>
              <PieChart data={ACCOUNT_SHARE} size={170} />
            </div>

            <div className="dash-panel dash-panel-wide">
              <h4>Recent transactions</h4>
              <p className="muted">Today and yesterday</p>
              <ul className="dash-list">
                {RECENT_TRANSACTIONS.map((row) => (
                  <li key={`${row.name}-${row.time}`}>
                    <span className="dash-list-avatar">
                      {row.name
                        .split(' ')
                        .map((part) => part[0])
                        .slice(0, 2)
                        .join('')}
                    </span>
                    <span className="dash-list-main">
                      <strong>{row.name}</strong>
                      <small>{row.detail}</small>
                    </span>
                    <small className="dash-list-time">{row.time}</small>
                    <span
                      className={`dash-list-amount ${row.isIn ? 'is-in' : 'is-out'}`}
                    >
                      {row.isIn ? '+' : '-'}
                      {formatNumber(row.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </PageCardBody>
      </PageCard>

      <PageCard title="Form inputs" subtitle="FormGrid with every input component">
        <PageCardBody>
          <FormGrid>
            <FormColumn span={4}>
              <InputText
                label="Name"
                required
                value={values.name_en}
                onChange={onInput('name_en')}
              />
            </FormColumn>
            <FormColumn span={4}>
              <InputText
                label="Member No"
                value={values.member_no}
                disabled
                onChange={onInput('member_no')}
              />
            </FormColumn>
            <FormColumn span={4}>
              <Dropdown
                label="Branch"
                required
                options={BRANCH_OPTIONS}
                sort
                value={values.branch}
                onChange={(event) => change('branch', event.target.value)}
              />
            </FormColumn>

            <FormColumn span={4}>
              <InputNumber
                label="Amount"
                min="0"
                step="0.01"
                value={values.amount}
                onChange={onInput('amount')}
              />
            </FormColumn>
            <FormColumn span={4}>
              <InputNumber
                label="Profit rate (%)"
                min="0"
                max="100"
                value={values.rate}
                onChange={onInput('rate')}
              />
            </FormColumn>
            <FormColumn span={4}>
              <InputCalendar
                label="Opening date"
                value={values.opened}
                onChange={onInput('opened')}
              />
            </FormColumn>

            <FormColumn span={6}>
              <InputPassword
                label="Password"
                value={values.password}
                onChange={onInput('password')}
              />
            </FormColumn>
            <FormColumn span={6}>
              <InputText
                label="Email"
                type="email"
                placeholder="name@example.com"
                error=""
              />
            </FormColumn>

            <FormColumn span={6}>
              <InputOptions
                label="Payment"
                inline
                options={[
                  { value: 'cash', label: 'Cash' },
                  { value: 'bank', label: 'Bank' },
                ]}
                value={values.payment}
                onChange={(event) => change('payment', event.target.value)}
              />
            </FormColumn>
            <FormColumn span={6}>
              <InputCheckbox
                label="Active member"
                hint="Shown with a hint line"
                checked={values.active}
                onChange={(event) => change('active', event.target.checked)}
              />
            </FormColumn>

            <FormColumn span={12}>
              <InputTextArea
                label="Note"
                rows={3}
                value={values.note}
                onChange={onInput('note')}
              />
            </FormColumn>

            <FormColumn span={4}>
              <InputText label="With error" value="Bad value" error="This value is not valid" />
            </FormColumn>
            <FormColumn span={4}>
              <InputText label="Read only" value="Read only value" readOnly />
            </FormColumn>
            <FormColumn span={4}>
              <InputText label="Placeholder" placeholder="Type here..." />
            </FormColumn>
          </FormGrid>
        </PageCardBody>
      </PageCard>

      <PageCard title="More inputs" subtitle="Switch, date, time, calendar, slider and multi select">
        <PageCardBody>
          <FormGrid>
            <FormColumn span={4}>
              <InputSwitch
                label="Active member"
                hint="Slide to turn the sample member on or off"
                checked={values.active}
                onChange={(event) => change('active', event.target.checked)}
              />
            </FormColumn>
            <FormColumn span={4}>
              <InputSwitch
                label="Disabled switch"
                checked={false}
                disabled
                onChange={() => {}}
              />
            </FormColumn>
            <FormColumn span={4}>
              <InputSwitch label="With error" checked error="This option is required" />
            </FormColumn>

            <FormColumn span={4}>
              <InputDate
                label="Date"
                value={values.opened}
                onChange={onInput('opened')}
              />
            </FormColumn>
            <FormColumn span={4}>
              <InputTime
                label="Time"
                value={values.openTime}
                onChange={onInput('openTime')}
              />
            </FormColumn>
            <FormColumn span={4}>
              <InputCalendar
                label="Date and time"
                format="datetime"
                value={values.openedAt}
                onChange={onInput('openedAt')}
              />
            </FormColumn>

            <FormColumn span={6}>
              <InputSlider
                label="Profit rate"
                min={0}
                max={15}
                step={0.5}
                suffix="%"
                value={values.rate}
                onChange={onInput('rate')}
              />
            </FormColumn>
            <FormColumn span={6}>
              <InputSlider
                label="Share count"
                min={0}
                max={100}
                step={1}
                value={values.amount}
                onChange={onInput('amount')}
              />
            </FormColumn>

            <FormColumn span={8}>
              <MultiSelect
                label="Branches"
                required
                options={BRANCH_OPTIONS}
                value={values.branches}
                onChange={(event) => change('branches', event.target.value)}
              />
            </FormColumn>
            <FormColumn span={4}>
              <MultiSelect
                label="With error"
                options={BRANCH_OPTIONS}
                value={[]}
                error="Select at least one branch"
                onChange={() => {}}
              />
            </FormColumn>

            <FormColumn span={6}>
              <InputFile
                label="Photo"
                accept="image/*"
                hint="PNG or JPG, up to 2 MB"
                onChange={(event) => toast.success(`Selected ${event.target.files.length} file(s)`)}
              />
            </FormColumn>
            <FormColumn span={6}>
              <InputFile
                label="Documents"
                multiple
                hint="Choose one or more files"
                placeholder="No documents chosen"
                onChange={() => {}}
              />
            </FormColumn>
            <FormColumn span={6}>
              <InputFile label="With error" error="Choose a file to continue" onChange={() => {}} />
            </FormColumn>
            <FormColumn span={6}>
              <InputFile label="Disabled" disabled placeholder="Not available" onChange={() => {}} />
            </FormColumn>

            <FormColumn span={12}>
              <h3>Picture card</h3>
              <div className="button-row">
                <PictureCard name="Karim Ahmed" detail="M-1001" size="sm" />
                <PictureCard name="Fatima Begum" detail="M-1002" size="md" />
                <PictureCard name="Rahim Uddin" detail="M-1003" size="lg" />
                <PictureCard detail="Photo not added" size="lg" />
              </div>
            </FormColumn>
          </FormGrid>
        </PageCardBody>
      </PageCard>

      <PageCard
        title="Table"
        subtitle="Search, sort, paging, footer row and action buttons"
        actions={
          <Button variant="secondary" size="sm" onClick={() => setRows(SAMPLE_ROWS)}>
            Reset rows
          </Button>
        }
      >
        <PageCardBody>
          <DataTable
            columns={columns}
            rows={rows}
            emptyText="No members found"
            searchPlaceholder="Search member..."
            exportFileName="example-members"
          />
        </PageCardBody>
      </PageCard>

      <PageCard title="Messages" subtitle="Toast, confirm dialog, modal and drawer">
        <PageCardBody>
          <div className="button-row">
            <Button onClick={() => toast.success('Saved successfully')}>Success toast</Button>
            <Button variant="danger" onClick={() => toast.error('Something went wrong')}>
              Error toast
            </Button>
            <Button
              variant="warning"
              onClick={async () => {
                const ok = await confirm({
                  title: 'Confirm action',
                  message: 'Do you want to run this sample action?',
                  confirmLabel: 'Run',
                });
                if (ok) toast.success('Action confirmed');
              }}
            >
              Confirm dialog
            </Button>
            <Button variant="secondary" onClick={() => setModalOpen(true)}>
              Modal
            </Button>
            <Button variant="info" onClick={() => setDrawer({ side: 'left', size: 'sm' })}>
              Drawer left
            </Button>
            <Button variant="info" onClick={() => setDrawer({ side: 'right', size: 'md' })}>
              Drawer right
            </Button>
            <Button variant="help" onClick={() => setDrawer({ side: 'right', size: 'lg' })}>
              Drawer large
            </Button>
          </div>

          <h3>Drawer sizes</h3>
          <div className="button-row">
            <Button variant="secondary" size="sm" onClick={() => setDrawer({ side: 'right', size: 'sm' })}>
              Small
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setDrawer({ side: 'right', size: 'md' })}>
              Medium
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setDrawer({ side: 'right', size: 'lg' })}>
              Large
            </Button>
          </div>
        </PageCardBody>
      </PageCard>

      {modalOpen && (
        <Modal
          title="Sample modal"
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setModalOpen(false);
                  toast.success('Modal saved');
                }}
              >
                Save
              </Button>
            </>
          }
        >
          <p>Total balance in the table: {total.toLocaleString()}</p>
          <InputText
            label="Name"
            value={values.name_en}
            onChange={onInput('name_en')}
          />
        </Modal>
      )}

      <Drawer
        open={Boolean(drawer)}
        onClose={() => setDrawer(null)}
        side={drawer?.side}
        size={drawer?.size}
        title="Sample drawer"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDrawer(null)}>
              Close
            </Button>
            <Button
              onClick={() => {
                setDrawer(null);
                toast.success('Drawer saved');
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <InputText label="Name" value={values.name_en} onChange={onInput('name_en')} />
        <Dropdown
          label="Branch"
          options={BRANCH_OPTIONS}
          value={values.branch}
          onChange={(event) => change('branch', event.target.value)}
        />
        <InputTextArea label="Note" value={values.note} onChange={onInput('note')} />
      </Drawer>
    </div>
  );
}
