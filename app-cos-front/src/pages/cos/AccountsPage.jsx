import { useCallback, useEffect, useState } from "react";
import Breadcrumb from "@/components/Breadcrumb";
import PageCard from "@/components/PageCard";
import PageToolbar from "@/components/PageToolbar";
import DataTable, { Row } from "@/components/DataTable";
import Button from "@/components/Button";
import Badge from "@/components/Badge";
import Dropdown from "@/components/Dropdown";
import Modal, { ModalBody, ModalFooter } from "@/components/Modal";
import DescriptionList from "@/components/DescriptionList";
import EmptyState from "@/components/EmptyState";
import { useUI } from "@/context/AppUIContext";
import { apiGet, apiRequest } from "@/utils/api";
import { formatDate, formatMoney, statusVariant, titleCase } from "@/lib/format";
import { IconEye } from "@/icons";

const STATUS_OPTIONS = [
  { label: "All statuses", value: "" },
  { label: "Active", value: "active" },
  { label: "Pending", value: "pending" },
  { label: "Blocked", value: "blocked" },
  { label: "Closed", value: "closed" },
];

const AccountsPage = () => {
  const { showToast } = useUI();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pageSize: 20, total: 0 });
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [statement, setStatement] = useState(null);
  const [statementOpen, setStatementOpen] = useState(false);
  const [statementLoading, setStatementLoading] = useState(false);

  const load = useCallback(async () => {
    try {
      const query = new URLSearchParams({
        page: String(page),
        pageSize: "20",
        ...(status ? { status } : {}),
      });
      const response = await apiRequest(`accounts?${query.toString()}`);
      setRows(response?.data || []);
      setMeta(response?.meta || { page, pageSize: 20, total: 0 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    let active = true;
    const query = new URLSearchParams({
      page: String(page),
      pageSize: "20",
      ...(status ? { status } : {}),
    });
    apiRequest(`accounts?${query.toString()}`)
      .then((response) => {
        if (!active) return;
        setRows(response?.data || []);
        setMeta(response?.meta || { page, pageSize: 20, total: 0 });
        setError(null);
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [page, status]);

  const openStatement = async (row) => {
    setStatementOpen(true);
    setStatement(null);
    setStatementLoading(true);
    try {
      setStatement(await apiGet(`accounts/${row.id}/statement?limit=50`));
    } catch (err) {
      showToast("Could not load statement", { detail: err.message, variant: "danger" });
      setStatementOpen(false);
    } finally {
      setStatementLoading(false);
    }
  };

  const columns = [
      {
        key: "account_no",
        header: "Account",
        sortable: true,
        body: (row) => (
          <div className="stack stack-sm">
            <span style={{ fontWeight: "bold" }}>{row.account_no}</span>
            <span>{row.account_name}</span>
          </div>
        ),
      },
      {
        key: "member_name",
        header: "Member",
        body: (row) => (
          <div className="stack stack-sm">
            <span>{row.member_name}</span>
            {row.member_no && <span className="text-muted">{row.member_no}</span>}
          </div>
        ),
      },
      {
        key: "product_name",
        header: "Product",
        body: (row) => (
          <div className="stack stack-sm">
            <span>{row.product_name}</span>
            <span className="text-muted">{titleCase(row.product_category)}</span>
          </div>
        ),
      },
      {
        key: "balance",
        header: "Balance",
        align: "right",
        body: (row) => formatMoney(row.balance),
      },
      {
        key: "opening_date",
        header: "Opened",
        body: (row) => formatDate(row.opening_date),
      },
      {
        key: "status",
        header: "Status",
        body: (row) => (
          <Badge value={titleCase(row.status)} variant={statusVariant(row.status)} size="sm" />
        ),
      },
      {
        key: "actions",
        header: "",
        align: "right",
        body: (row) => (
          <Row>
            <Button
              icon={<IconEye size={14} />}
              size="sm"
              variant="neutral"
              outlined
              aria-label={`View ${row.account_no}`}
              onClick={() => openStatement(row)}
            />
          </Row>
        ),
      },
    ];

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Accounts" }]} />

      <PageCard
        title="Member accounts"
        subtitle="Savings, DPS, FDR and loan accounts with live ledger balances"
      >
        <PageToolbar
          left={
            <Dropdown
              options={STATUS_OPTIONS}
              value={status}
              onChange={(value) => {
                setStatus(value);
                setPage(1);
              }}
              searchable={false}
              placeholder="Status"
            />
          }
          right={<span className="text-muted">{meta.total} accounts</span>}
        />

        {error ? (
          <EmptyState
            title="Could not load accounts"
            description={error}
            action={
              <Button
                label="Retry"
                size="sm"
                onClick={() => {
                  setLoading(true);
                  load();
                }}
              />
            }
          />
        ) : (
          <DataTable
            columns={columns}
            rows={rows}
            loading={loading}
            striped
            page={meta.page}
            pageSize={meta.pageSize}
            total={meta.total}
            onPageChange={setPage}
            emptyTitle="No accounts found"
            emptyDescription="Open a savings account from a member profile to get started."
          />
        )}
      </PageCard>

      <Modal
        open={statementOpen}
        onClose={() => setStatementOpen(false)}
        title={statement?.account?.account_no || "Account statement"}
        subtitle="Posted ledger entries"
        size="lg"
      >
        <ModalBody>
          {statementLoading ? (
            <p className="text-muted">Loading statement…</p>
          ) : statement ? (
            <div className="stack">
              <DescriptionList
                columns={2}
                items={[
                  { label: "Account", value: statement.account?.account_no },
                  { label: "Current balance", value: formatMoney(statement.balance) },
                ]}
              />

              <PageCard title="Entries" subtitle={`${statement.entries?.length || 0} movements`} size="sm">
                <DataTable
                  rows={statement.entries || []}
                  dense
                  pagination={false}
                  columns={[
                    { key: "transaction_no", header: "Transaction" },
                    {
                      key: "transaction_date",
                      header: "Date",
                      body: (row) => formatDate(row.transaction_date),
                    },
                    { key: "transaction_type", header: "Type", body: (row) => titleCase(row.transaction_type) },
                    {
                      key: "debit_amount",
                      header: "Debit",
                      align: "right",
                      body: (row) => formatMoney(row.debit_amount),
                    },
                    {
                      key: "credit_amount",
                      header: "Credit",
                      align: "right",
                      body: (row) => formatMoney(row.credit_amount),
                    },
                    { key: "narration", header: "Narration" },
                  ]}
                  emptyTitle="No entries yet"
                />
              </PageCard>
            </div>
          ) : null}
        </ModalBody>
        <ModalFooter
          right={
            <Button label="Close" variant="neutral" outlined onClick={() => setStatementOpen(false)} />
          }
        />
      </Modal>
    </div>
  );
};

export default AccountsPage;
