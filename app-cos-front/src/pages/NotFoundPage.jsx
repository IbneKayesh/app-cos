import PageCard from "../components/PageCard";
import EmptyState from "../components/EmptyState";
import Button from "../components/Button";
import { IconArrowLeft, IconSearch } from "../icons";
import { Link } from "react-router-dom";

/**
 * NotFoundPage — fallback for unknown in-app routes.
 */
const NotFoundPage = () => (
  <PageCard title="Page not found" subtitle="404">
    <div className="empty-state">
      <img
        src={`${import.meta.env.BASE_URL}not_found.gif`}
        alt="not found"
        width={780}
        height={400}
      />
      <p className="empty-state-title">Page is Not Found!</p>
      <p className="empty-state-description">
        The page you asked for does not exist or has moved.
      </p>
      <div className="empty-state-action">
        <Link to="/" className="row">
          <Button
            label="Back to home"
            icon={<IconArrowLeft />}
            variant="primary"
          />
        </Link>
      </div>
    </div>
  </PageCard>
);

export default NotFoundPage;
