import Button from '@/components/Button.jsx';
import DataTable from '@/components/DataTable.jsx';
import PageCard, { PageCardBody, PageCardHeader } from '@/components/PageCard.jsx';
import { IconCheck, IconSearch } from '@/icons/index.jsx';
import { useNotifications } from '@/hooks/useNotifications.js';

/** Central notification list. */
export default function NotificationsPage() {
  const notifications = useNotifications();
  const { pgView, pgName, isBusy, error, listData, formData } = notifications;

  const columns = [
    { key: 'title', label: 'Title' },
    { key: 'message', label: 'Message' },
    { key: 'category', label: 'Category' },
    { key: 'branch_name', label: 'Branch' },
    { key: 'status', label: 'Status', badge: true },
    { key: 'created_at', label: 'Created', type: 'datetime' },
    {
      key: '#',
      label: 'Action',
      className: 'actions-col',
      sortable: false,
      body: (row) =>
        row.status === 'Unread' ? (
          <Button
            variant="link"
            size="sm"
            icon={<IconCheck />}
            onClick={() => notifications.markRead(row)}
          >
            Mark read
          </Button>
        ) : null,
    },
  ];

  return (
    <PageCard>
      <PageCardHeader
        title={pgName.title}
        subtitle={pgName.subtitle}
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              icon={<IconCheck />}
              onClick={notifications.markAllRead}
              disabled={notifications.isBusy || notifications.unreadCount === 0}
            >
              Mark all read
            </Button>
            <Button
              size="sm"
              icon={<IconSearch />}
              onClick={notifications.getAll}
              disabled={notifications.isBusy}
            >
              Refresh
            </Button>
          </>
        }
      />
      {pgView === "form" ? (
        <PageCardBody />
      ) : (
      <PageCardBody>
        <DataTable
          columns={columns}
          rows={notifications.listData}
          loading={notifications.isBusy}
          emptyText="No notifications yet"
          searchPlaceholder="Search notifications..."
          exportFileName="notifications"
        />
      </PageCardBody>
      )}
    </PageCard>
  );
}
