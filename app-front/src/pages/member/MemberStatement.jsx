import { Link, useParams } from 'react-router-dom';
import Button from '@/components/Button.jsx';
import { useMemberProfile } from '@/hooks/useMember.js';
import { formatDate, formatMoney } from '@/lib/format.js';

/** Printable member statement with accounts, groups, loans and journals. */
export default function MemberStatement() {
  const { id } = useParams();
  const { listData, error, isBusy, totals } = useMemberProfile(id);

  if (isBusy) return <div className="card empty-state">Loading statement...</div>;
  if (error) return <div className="card empty-state">{error}</div>;
  if (!listData) return null;

  const { member, savings, dps, fdr, groups, loans, journals } = listData;
  const {
    openingDeposit: openingTotal,
    maturityAmount: maturityTotal,
    fdrPrincipal: fdrTotal,
    loanOutstanding: loanTotal,
    groupDeposits: groupTotal,
    journalDebit: journalTotal,
  } = totals;

  return (
    <div className="statement-page">
      <div className="statement-actions no-print">
        <Link className="btn btn-secondary btn-sm" to="/members">
          ← Back to members
        </Link>
        <Button size="sm" onClick={() => window.print()}>
          Print statement
        </Button>
      </div>

      <article className="statement">
        <header className="statement-header">
          <div>
            <h2>{member.society_name}</h2>
            <p>
              {member.branch_name || 'Head office'} · {member.currency_code}
            </p>
          </div>
          <div className="statement-heading">
            <h3>Member Statement</h3>
            <p>Issued {formatDate(new Date().toISOString())}</p>
          </div>
        </header>

        <dl className="statement-meta">
          <div>
            <dt>Member No</dt>
            <dd>{member.member_no}</dd>
          </div>
          <div>
            <dt>Name</dt>
            <dd>{member.name_en}</dd>
          </div>
          <div>
            <dt>Group / Role</dt>
            <dd>
              {member.member_group} / {member.member_role}
            </dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{member.status}</dd>
          </div>
          <div>
            <dt>Joined</dt>
            <dd>{formatDate(member.joining_date)}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{member.phone || '—'}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{member.email || '—'}</dd>
          </div>
          <div>
            <dt>Shares</dt>
            <dd>{member.share_count}</dd>
          </div>
          <div className="statement-meta-wide">
            <dt>Address</dt>
            <dd>{member.present_address || '—'}</dd>
          </div>
        </dl>

        <section className="statement-section">
          <h4>Savings accounts</h4>
          <table className="table statement-table">
            <thead>
              <tr>
                <th>Account No</th>
                <th>Product</th>
                <th>Opened</th>
                <th className="align-right">Opening Deposit</th>
                <th className="align-right">Min. Balance</th>
                <th className="align-right">Profit Rate %</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {savings.length === 0 && (
                <tr>
                  <td colSpan={7} className="empty">
                    No savings accounts
                  </td>
                </tr>
              )}
              {savings.map((account) => (
                <tr key={account.id}>
                  <td>{account.savings_account_no}</td>
                  <td>{account.product_name || '—'}</td>
                  <td>{formatDate(account.opening_date)}</td>
                  <td className="align-right">{formatMoney(account.opening_deposit)}</td>
                  <td className="align-right">{formatMoney(account.minimum_balance)}</td>
                  <td className="align-right">{account.profit_rate}</td>
                  <td>{account.status}</td>
                </tr>
              ))}
            </tbody>
            {savings.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={3}>Total opening deposits</td>
                  <td className="align-right">{formatMoney(openingTotal)}</td>
                  <td colSpan={3} />
                </tr>
              </tfoot>
            )}
          </table>
        </section>

        <section className="statement-section">
          <h4>DPS accounts</h4>
          <table className="table statement-table">
            <thead>
              <tr>
                <th>Account No</th>
                <th>Product</th>
                <th>Installment</th>
                <th>Frequency</th>
                <th>Maturity</th>
                <th className="align-right">Expected Maturity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {dps.length === 0 && (
                <tr>
                  <td colSpan={7} className="empty">
                    No DPS accounts
                  </td>
                </tr>
              )}
              {dps.map((account) => (
                <tr key={account.id}>
                  <td>{account.dps_account_no}</td>
                  <td>{account.product_name || '—'}</td>
                  <td>{formatMoney(account.installment_amount)}</td>
                  <td>{account.frequency}</td>
                  <td>{formatDate(account.maturity_date)}</td>
                  <td className="align-right">
                    {formatMoney(account.expected_maturity_amount)}
                  </td>
                  <td>{account.status}</td>
                </tr>
              ))}
            </tbody>
            {dps.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={5}>Total expected maturity</td>
                  <td className="align-right">{formatMoney(maturityTotal)}</td>
                  <td />
                </tr>
              </tfoot>
            )}
          </table>
        </section>

        <section className="statement-section">
          <h4>FDR accounts</h4>
          <table className="table statement-table">
            <thead>
              <tr>
                <th>FDR No</th>
                <th>Product</th>
                <th className="align-right">Principal</th>
                <th className="align-right">Profit Rate %</th>
                <th>Start</th>
                <th>Maturity</th>
                <th className="align-right">Maturity Value</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {fdr.length === 0 && (
                <tr>
                  <td colSpan={8} className="empty">
                    No FDR accounts
                  </td>
                </tr>
              )}
              {fdr.map((account) => (
                <tr key={account.id}>
                  <td>{account.fdr_account_no}</td>
                  <td>{account.product_name || '—'}</td>
                  <td className="align-right">{formatMoney(account.principal_amount)}</td>
                  <td className="align-right">{account.profit_rate}</td>
                  <td>{formatDate(account.start_date)}</td>
                  <td>{formatDate(account.maturity_date)}</td>
                  <td className="align-right">
                    {formatMoney(account.expected_maturity_amount)}
                  </td>
                  <td>{account.status}</td>
                </tr>
              ))}
            </tbody>
            {fdr.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={2}>Total principal</td>
                  <td className="align-right">{formatMoney(fdrTotal)}</td>
                  <td colSpan={5} />
                </tr>
              </tfoot>
            )}
          </table>
        </section>

        <section className="statement-section">
          <h4>Member groups</h4>
          <table className="table statement-table">
            <thead>
              <tr>
                <th>Group No</th>
                <th>Group</th>
                <th className="align-right">Share</th>
                <th className="align-right">Members</th>
                <th className="align-right">Months Collected</th>
                <th className="align-right">My Deposits</th>
                <th>Won</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {groups.length === 0 && (
                <tr>
                  <td colSpan={8} className="empty">
                    No member groups
                  </td>
                </tr>
              )}
              {groups.map((group) => (
                <tr key={group.membership_id}>
                  <td>{group.group_no}</td>
                  <td>{group.group_name}</td>
                  <td className="align-right">{formatMoney(group.share_value)}</td>
                  <td className="align-right">{group.member_count}</td>
                  <td className="align-right">{group.collected_months}</td>
                  <td className="align-right">{formatMoney(group.total_deposited)}</td>
                  <td>{group.won_month || '—'}</td>
                  <td>{group.group_status}</td>
                </tr>
              ))}
            </tbody>
            {groups.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={5}>Total deposits</td>
                  <td className="align-right">{formatMoney(groupTotal)}</td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            )}
          </table>
        </section>

        <section className="statement-section">
          <h4>Loans</h4>
          <table className="table statement-table">
            <thead>
              <tr>
                <th>Loan No</th>
                <th>Product</th>
                <th className="align-right">Principal</th>
                <th className="align-right">Profit Rate %</th>
                <th>Disbursed</th>
                <th className="align-right">Installments</th>
                <th className="align-right">Outstanding</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loans.length === 0 && (
                <tr>
                  <td colSpan={8} className="empty">
                    No loans
                  </td>
                </tr>
              )}
              {loans.map((loan) => (
                <tr key={loan.id}>
                  <td>{loan.loan_account_no}</td>
                  <td>{loan.product_name || '—'}</td>
                  <td className="align-right">{formatMoney(loan.principal_amount)}</td>
                  <td className="align-right">{loan.profit_rate}</td>
                  <td>{formatDate(loan.disbursement_date)}</td>
                  <td className="align-right">{loan.total_installments}</td>
                  <td className="align-right">
                    {formatMoney(loan.outstanding_principal)}
                  </td>
                  <td>{loan.status}</td>
                </tr>
              ))}
            </tbody>
            {loans.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={6}>Total outstanding</td>
                  <td className="align-right">{formatMoney(loanTotal)}</td>
                  <td />
                </tr>
              </tfoot>
            )}
          </table>
        </section>

        <section className="statement-section">
          <h4>Journal activity</h4>
          <table className="table statement-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Journal No</th>
                <th>Type</th>
                <th>Narration</th>
                <th className="align-right">Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {journals.length === 0 && (
                <tr>
                  <td colSpan={6} className="empty">
                    No journal entries
                  </td>
                </tr>
              )}
              {journals.map((journal) => (
                <tr key={journal.id}>
                  <td>{formatDate(journal.journal_date)}</td>
                  <td>{journal.journal_no}</td>
                  <td>{journal.journal_type}</td>
                  <td>{journal.narration}</td>
                  <td className="align-right">{formatMoney(journal.total_debit)}</td>
                  <td>{journal.status}</td>
                </tr>
              ))}
            </tbody>
            {journals.length > 0 && (
              <tfoot>
                <tr>
                  <td colSpan={4}>Total debit</td>
                  <td className="align-right">{formatMoney(journalTotal)}</td>
                  <td />
                </tr>
              </tfoot>
            )}
          </table>
        </section>

        <footer className="statement-footer">
          <p>This is a computer-generated statement and does not require a signature.</p>
          <p>Member signature: ______________________________</p>
        </footer>
      </article>
    </div>
  );
}
