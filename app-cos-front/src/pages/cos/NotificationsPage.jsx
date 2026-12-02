import { useState } from "react";
import Breadcrumb from "@/components/Breadcrumb";
import PageCard from "@/components/PageCard";
import PageToolbar from "@/components/PageToolbar";
import DataTable, { Row } from "@/components/DataTable";
import TabPage from "@/components/TabPage";
import Button from "@/components/Button";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import { useUI } from "@/context/AppUIContext";
import useApiData from "@/hooks/cos/useApiData";
import { apiPatch } from "@/utils/api";
import { formatDate, statusVariant, titleCase } from "@/lib/format";

const NotificationsPage = () => {
  const { showToast } = useUI();
  const { data: notifications, loading, error, reload } = useApiData("notifications", []);
  const { data: sms, loading: smsLoading } = useApiData("notifications/sms", []);
  const { data: emails, loading: emailLoading } = useApiData("notifications/email", []);
  const [working, setWorking] = useState(null);

  const unread = (notifications || []).filter((row) => !row.is_read).length;

  const markRead = async (row) => {
    setWorking(row.id);
    try {
      await apiPatch(`notifications/${row.id}/read`, {});
      await reload();
    } catch (err) {
      showToast("Could not mark notification read", { detail: err.message, variant: "danger" });
    } finally {
      setWorking(null);
    }
  };

  const tabs = [
    {
      id: "inbox",
      label: "Inbox",
      badge: unread,
      content: (
        <PageCard title="In-app notifications" subtitle={`${unread} unread of ${notifications?.length || 0}`}>
          <PageToolbar right={<Button label="Refresh" size="sm" variant="neutral" outlined onClick={reload} />} />
          {error ? (
            <EmptyState title="Could not load notifications" description={error} />
          ) : (
            <DataTable
              rows={notifications || []}
              loading={loading}
              striped
              pageSize={15}
              columns={[
                {
                  key: "title",
                  header: "Notification",
                  body: (row) => (
                    <div className="stack stack-sm">
                      <span style={{ fontWeight: row.is_read ? undefined : "bold" }}>{row.title}</span>
                      <span className="text-muted">{row.message}</span>
                    </div>
                  ),
                },
                { key: "notification_type", header: "Type", body: (row) => titleCase(row.notification_type) },
                {
                  key: "reference",
                  header: "Reference",
                  body: (row) => (
                    <div className="stack stack-sm">
                      <span>{titleCase(row.reference_type)}</span>
                      <span className="text-muted">{row.reference_id}</span>
                    </div>
                  ),
                },
                { key: "created_at", header: "Created", body: (row) => formatDate(row.created_at) },
                {
                  key: "is_read",
                  header: "Status",
                  body: (row) => (
                    <Badge value={row.is_read ? "Read" : "Unread"} variant={row.is_read ? "neutral" : "warning"} size="sm" />
                  ),
                },
                {
                  key: "actions",
                  header: "",
                  align: "right",
                  body: (row) =>
                    row.is_read ? null : (
                      <Row>
                        <Button
                          label="Mark read"
                          size="sm"
                          variant="neutral"
                          outlined
                          loading={working === row.id}
                          onClick={() => markRead(row)}
                        />
                      </Row>
                    ),
                },
              ]}
              emptyTitle="No notifications"
              emptyDescription="Approvals, payments and due reminders are delivered here."
            />
          )}
        </PageCard>
      ),
    },
    {
      id: "sms",
      label: "SMS log",
      badge: sms?.length || 0,
      content: (
        <PageCard title="SMS delivery log" subtitle="Every outbound SMS with provider status">
          <DataTable
            rows={sms || []}
            loading={smsLoading}
            striped
            pageSize={15}
            columns={[
              {
                key: "phone",
                header: "Recipient",
                body: (row) => (
                  <div className="stack stack-sm">
                    <span>{row.phone}</span>
                    <span className="text-muted">{row.member_no || "—"}</span>
                  </div>
                ),
              },
              { key: "message", header: "Message", wrap: "clamp" },
              { key: "provider", header: "Provider" },
              { key: "provider_reference", header: "Reference" },
              {
                key: "status",
                header: "Status",
                body: (row) => (
                  <Badge value={titleCase(row.status)} variant={statusVariant(row.status)} size="sm" />
                ),
              },
              { key: "sent_at", header: "Sent", body: (row) => formatDate(row.sent_at) },
              { key: "error_message", header: "Error", wrap: "clamp" },
            ]}
            emptyTitle="No SMS messages"
            emptyDescription="SMS delivery logs appear when a provider is connected."
          />
        </PageCard>
      ),
    },
    {
      id: "email",
      label: "Email log",
      badge: emails?.length || 0,
      content: (
        <PageCard title="Email delivery log" subtitle="Outbound receipts and notices">
          <DataTable
            rows={emails || []}
            loading={emailLoading}
            striped
            pageSize={15}
            columns={[
              { key: "recipient", header: "Recipient" },
              { key: "subject", header: "Subject" },
              { key: "message", header: "Message", wrap: "clamp" },
              {
                key: "status",
                header: "Status",
                body: (row) => (
                  <Badge value={titleCase(row.status)} variant={statusVariant(row.status)} size="sm" />
                ),
              },
              { key: "sent_at", header: "Sent", body: (row) => formatDate(row.sent_at) },
              { key: "error_message", header: "Error", wrap: "clamp" },
            ]}
            emptyTitle="No emails"
            emptyDescription="Email delivery logs appear when a provider is connected."
          />
        </PageCard>
      ),
    },
  ];

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Notifications" }]} />
      <PageCard title="Notifications & communications" subtitle="In-app inbox, SMS and email delivery history">
        <TabPage tabs={tabs} />
      </PageCard>
    </div>
  );
};

export default NotificationsPage;
