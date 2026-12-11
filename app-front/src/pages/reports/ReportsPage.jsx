import PageCard, { PageCardBody, PageCardHeader } from '@/components/PageCard.jsx';
import Button from '@/components/Button.jsx';
import { IconSearch } from '@/icons/index.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import InputCalendar from '@/components/InputCalendar.jsx';
import { formatDate, formatMoney } from '@/lib/format.js';
import { REPORT_TABS, useReports } from '@/hooks/useReports.js';

function AccountTable({ rows, emptyText, total }) {
  return (
    <div className="table-scroll">
      <table className="table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Account</th>
            <th className="align-right">Debit</th>
            <th className="align-right">Credit</th>
            <th className="align-right">Balance</th>
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map((row) => (
              <tr key={row.id}>
                <td>{row.account_code}</td>
                <td>{row.name_en}</td>
                <td className="align-right">{formatMoney(row.debit)}</td>
                <td className="align-right">{formatMoney(row.credit)}</td>
                <td className="align-right">{formatMoney(row.balance)}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={5} className="empty">
                {emptyText}
              </td>
            </tr>
          )}
        </tbody>
        {total !== undefined && rows.length > 0 && (
          <tfoot>
            <tr>
              <td colSpan={4}>Total</td>
              <td className="align-right">{formatMoney(total)}</td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

function ReportSummary({ items }) {
  return (
    <div className="report-summary">
      {items.map((item) => (
        <div className="card" key={item.label}>
          <span>{item.label}</span>
          <strong>{formatMoney(item.value)}</strong>
        </div>
      ))}
    </div>
  );
}

export default function ReportsPage() {
  const {
    tab,
    setTab,
    from,
    setFrom,
    to,
    setTo,
    branchId,
    setBranchId,
    accountId,
    setAccountId,
    partyId,
    setPartyId,
    data,
    loading,
    branches,
    accounts,
    parties,
    run,
  } = useReports();

  const accountReport = ['ledger', 'subledger', 'party'].includes(tab);
  const accountRequired = tab === 'ledger' || tab === 'subledger';

  return (
    <PageCard>
      <PageCardHeader title="Reports" subtitle="Journal-based accounting reports" />

      <PageCardBody>
        <div className="report">
          <div className="report-tabs">
            {REPORT_TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`report-tab ${tab === item.id ? 'is-active' : ''}`.trim()}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="report-filters">
            <Dropdown
              className="report-filter"
              value={branchId}
              placeholder="All branches"
              options={branches}
              onChange={(event) => setBranchId(event.target.value)}
            />
            <InputCalendar
              label="From"
              className="report-filter"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
            />
            <InputCalendar
              label="To"
              className="report-filter"
              value={to}
              onChange={(event) => setTo(event.target.value)}
            />

            {accountReport && (
              <Dropdown
                className="report-filter"
                value={accountId}
                placeholder="All ledger accounts"
                options={accounts}
                onChange={(event) => setAccountId(event.target.value)}
              />
            )}

            {(tab === 'ledger' || tab === 'subledger') && (
              <Dropdown
                className="report-filter"
                value={partyId}
                placeholder="All parties"
                options={parties}
                onChange={(event) => setPartyId(event.target.value)}
              />
            )}

            <Button variant="secondary" size="sm" icon={<IconSearch />} onClick={run}>
              Run report
            </Button>
          </div>

          <div className="report-body">
            {loading && <p className="muted">Loading report...</p>}

            {!loading && accountRequired && !accountId && (
              <p className="muted">Select a ledger account to run this report.</p>
            )}

            {!loading && tab === 'pnl' && data && (
              <>
                <ReportSummary
                  items={[
                    { label: 'Income', value: data.totals.income },
                    { label: 'Expense', value: data.totals.expense },
                    { label: 'Net profit', value: data.totals.netProfit },
                  ]}
                />

                <section className="report-section">
                  <h3>Income</h3>
                  <AccountTable rows={data.income} emptyText="No income activity" />
                </section>

                <section className="report-section">
                  <h3>Expenses</h3>
                  <AccountTable rows={data.expense} emptyText="No expense activity" />
                </section>
              </>
            )}

            {!loading && (tab === 'assets' || tab === 'liabilities') && data && (
              <section className="report-section">
                <h3>{tab === 'assets' ? 'Assets' : 'Liabilities'}</h3>
                <AccountTable
                  rows={data.rows}
                  emptyText={`No ${tab} activity`}
                  total={data.total}
                />
              </section>
            )}

            {!loading && tab === 'party' && data && (
              <section className="report-section">
                <h3>Party trial balance</h3>
                <div className="table-scroll">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Code</th>
                        <th>Ledger account</th>
                        <th>Party</th>
                        <th className="align-right">Debit</th>
                        <th className="align-right">Credit</th>
                        <th className="align-right">Balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.rows.length ? (
                        data.rows.map((row) => (
                          <tr key={`${row.account_id}-${row.party_id}`}>
                            <td>{row.account_code}</td>
                            <td>{row.account_name}</td>
                            <td>{row.party_name}</td>
                            <td className="align-right">{formatMoney(row.debit)}</td>
                            <td className="align-right">{formatMoney(row.credit)}</td>
                            <td className="align-right">{formatMoney(row.balance)}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="empty">
                            No party movement in this period
                          </td>
                        </tr>
                      )}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={3}>Total</td>
                        <td className="align-right">{formatMoney(data.totals.debit)}</td>
                        <td className="align-right">{formatMoney(data.totals.credit)}</td>
                        <td />
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </section>
            )}

            {!loading && tab === 'groups' && data && (
              <>
                <ReportSummary
                  items={[
                    { label: 'Collected', value: data.totals.collected },
                    { label: 'Paid to winners', value: data.totals.payout },
                  ]}
                />

                <section className="report-section">
                  <h3>Group collections &amp; winners</h3>
                  <div className="table-scroll">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Group</th>
                          <th>Month</th>
                          <th className="align-right">Paid</th>
                          <th className="align-right">Expected</th>
                          <th className="align-right">Collected</th>
                          <th>Winner</th>
                          <th className="align-right">Payout</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.rows.length ? (
                          data.rows.map((row) => (
                            <tr key={`${row.group_id}-${row.cycle_month ?? 'none'}`}>
                              <td>
                                {row.group_no} — {row.group_name}
                              </td>
                              <td>{row.cycle_month ? `M${row.cycle_month}` : '—'}</td>
                              <td className="align-right">
                                {row.paid_members} / {row.member_limit}
                              </td>
                              <td className="align-right">
                                {formatMoney(row.expected_collection)}
                              </td>
                              <td className="align-right">{formatMoney(row.collected)}</td>
                              <td>{row.winner_name || 'Not drawn'}</td>
                              <td className="align-right">{formatMoney(row.payout)}</td>
                              <td>{row.payout_date ? formatDate(row.payout_date) : '—'}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={8} className="empty">
                              No group collections in this period
                            </td>
                          </tr>
                        )}
                      </tbody>
                      <tfoot>
                        <tr>
                          <td colSpan={4}>Total</td>
                          <td className="align-right">{formatMoney(data.totals.collected)}</td>
                          <td />
                          <td className="align-right">{formatMoney(data.totals.payout)}</td>
                          <td />
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </section>
              </>
            )}

            {!loading && tab === 'ledger' && accountId && data && (
              <section className="report-section">
                <h3>
                  {data.account.account_code} — {data.account.name_en}
                </h3>
                <div className="table-scroll">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Journal</th>
                        <th>Party</th>
                        <th>Description</th>
                        <th className="align-right">Debit</th>
                        <th className="align-right">Credit</th>
                        <th className="align-right">Balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td colSpan={6}>Opening balance</td>
                        <td className="align-right">{formatMoney(data.openingBalance)}</td>
                      </tr>
                      {data.rows.length ? (
                        data.rows.map((row) => (
                          <tr key={`${row.journal_entry_id}-${row.line_no}`}>
                            <td>{formatDate(row.journal_date)}</td>
                            <td>{row.journal_no}</td>
                            <td>{row.party_name}</td>
                            <td className="truncate">{row.description}</td>
                            <td className="align-right">{formatMoney(row.debit)}</td>
                            <td className="align-right">{formatMoney(row.credit)}</td>
                            <td className="align-right">{formatMoney(row.balance)}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={7} className="empty">
                            No ledger entries in this period
                          </td>
                        </tr>
                      )}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={6}>Closing balance</td>
                        <td className="align-right">{formatMoney(data.closingBalance)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </section>
            )}

            {!loading && tab === 'subledger' && accountId && data && (
              <section className="report-section">
                <h3>
                  {data.account.account_code} — {data.account.name_en}
                </h3>
                <div className="table-scroll">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Party</th>
                        <th className="align-right">Debit</th>
                        <th className="align-right">Credit</th>
                        <th className="align-right">Balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.rows.length ? (
                        data.rows.map((row) => (
                          <tr key={row.party_id}>
                            <td>{row.party_name}</td>
                            <td className="align-right">{formatMoney(row.debit)}</td>
                            <td className="align-right">{formatMoney(row.credit)}</td>
                            <td className="align-right">{formatMoney(row.balance)}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} className="empty">
                            No party movement in this period
                          </td>
                        </tr>
                      )}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td>Total</td>
                        <td className="align-right">{formatMoney(data.totals.debit)}</td>
                        <td className="align-right">{formatMoney(data.totals.credit)}</td>
                        <td className="align-right">{formatMoney(data.totals.balance)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </section>
            )}
          </div>
        </div>
      </PageCardBody>
    </PageCard>
  );
}
