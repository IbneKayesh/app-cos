import PageCard, { PageCardBody, PageCardHeader } from '@/components/PageCard.jsx';
import Button from '@/components/Button.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import InputCalendar from '@/components/InputCalendar.jsx';
import { IconSearch } from '@/icons/index.jsx';
import { formatDate, formatMoney } from '@/lib/format.js';
import { usePartySubledger } from '@/hooks/useParty.js';

/** Party sub-ledger report with journal lines and running balance. */
export default function PartySubledgerPage() {
  const {
    pgView,
    pgName,
    isBusy,
    error,
    listData,
    formData,
    partyId,
    setPartyId,
    branchId,
    setBranchId,
    from,
    setFrom,
    to,
    setTo,
    parties,
    branches,
    run,
  } = usePartySubledger();

  return (
    <PageCard>
      <PageCardHeader
        title={pgName.title}
        subtitle={pgName.subtitle}
      />

      {pgView === "form" ? (
        <PageCardBody />
      ) : (
      <PageCardBody>
        <div className="report">
          <div className="report-filters">
            <Dropdown
              className="report-filter"
              value={partyId}
              placeholder="Select party"
              options={parties}
              onChange={(event) => setPartyId(event.target.value)}
            />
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
            <Button variant="secondary" size="sm" icon={<IconSearch />} onClick={run}>
              Run report
            </Button>
          </div>

          <div className="report-body">
            {isBusy && <p className="muted">Loading report...</p>}

            {!isBusy && !partyId && (
              <p className="muted">Select a party to run this report.</p>
            )}

            {!isBusy && partyId && !listData && !isBusy && (
              <p className="muted">No data for this party.</p>
            )}

            {!isBusy && listData && (
              <section className="report-section">
                <h3>
                  {listData.party.party_name}
                  {listData.party.account_code
                    ? ` — ${listData.party.account_code} ${listData.party.account_name}`
                    : ''}
                </h3>
                <p className="muted">
                  Source: {listData.party.source_type} · Opening balance:{' '}
                  {formatMoney(listData.openingBalance)} · Closing balance:{' '}
                  {formatMoney(listData.closingBalance)}
                </p>
                <div className="table-scroll">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Journal</th>
                        <th>Ledger</th>
                        <th>Description</th>
                        <th className="align-right">Debit</th>
                        <th className="align-right">Credit</th>
                        <th className="align-right">Balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td colSpan={6}>Opening balance</td>
                        <td className="align-right">{formatMoney(listData.openingBalance)}</td>
                      </tr>
                      {listData.rows.length ? (
                        listData.rows.map((row) => (
                          <tr key={`${row.journal_entry_id}-${row.line_no}`}>
                            <td>{formatDate(row.journal_date)}</td>
                            <td>{row.journal_no}</td>
                            <td>
                              {row.account_code} — {row.account_name}
                            </td>
                            <td className="truncate">{row.description}</td>
                            <td className="align-right">{formatMoney(row.debit)}</td>
                            <td className="align-right">{formatMoney(row.credit)}</td>
                            <td className="align-right">{formatMoney(row.balance)}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={7} className="empty">
                            No journal entries for this party in the selected period
                          </td>
                        </tr>
                      )}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={4}>Totals</td>
                        <td className="align-right">{formatMoney(listData.totals.debit)}</td>
                        <td className="align-right">{formatMoney(listData.totals.credit)}</td>
                        <td className="align-right">{formatMoney(listData.closingBalance)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </section>
            )}
          </div>
        </div>
      </PageCardBody>
      )}
    </PageCard>
  );
}
