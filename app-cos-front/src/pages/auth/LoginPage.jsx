import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Button from "@/components/Button";
import Checkbox from "@/components/Checkbox";
import InputText from "@/components/InputText";
import AppNoticeHost from "@/components/AppNoticeHost";
import useLogin from "@/hooks/auth/useLogin";
import { useApp } from "@/context/AppContext";
import { userInitials } from "@/lib/avatar";

/**
 * LoginPage — COS sign-in against the Express API.
 *
 * The remembered email is kept on this device; the access/refresh tokens are
 * stored by `useLogin` through the shared storage helper.
 */
const LoginPage = () => {
  const navigate = useNavigate();
  const { user, sessionExpired } = useApp();
  const {
    formData,
    errors,
    formError,
    submitting,
    remember,
    setRemember,
    remembered,
    forgetRememberedUser,
    handleChange,
    handleLogin,
  } = useLogin(() => navigate("/", { replace: true }));

  useEffect(() => {
    if (user && !submitting) navigate("/", { replace: true });
  }, [navigate, submitting, user]);

  return (
    <div className="login-page login-page-split">
      <AppNoticeHost />

      <div className="login-left">
        <div className="login-left-title">COS</div>
        <div className="login-left-sub">Cooperative Management System</div>
        <div className="login-left-sub">
          Members, savings, loans, collections and accounting in one workspace
        </div>
      </div>

      <div className="login-right">
        <div className="login-card login-card-form">
          <div className="login-right-logo">
            <img
              src={`${import.meta.env.BASE_URL}favicon.png`}
              alt="COS"
              width={64}
              height={64}
            />
          </div>
          <p className="login-subtitle">Sign in with your society account.</p>

          {sessionExpired && (
            <div className="login-alert" role="alert">
              Your session has ended. Please sign in again.
            </div>
          )}
          {formError && (
            <div className="login-alert login-alert-danger" role="alert">
              {formError}
            </div>
          )}

          <form className="login-form" noValidate onSubmit={handleLogin}>
            {remembered ? (
              <div className="login-remembered">
                <span className="login-remembered-avatar" aria-hidden="true">
                  {remembered.image ? (
                    <img src={remembered.image} alt="" />
                  ) : (
                    userInitials(remembered.name || remembered.username)
                  )}
                </span>

                <span className="login-remembered-text">
                  <span className="login-remembered-name">
                    {remembered.name || remembered.username}
                  </span>
                  <span className="login-remembered-user">
                    {remembered.username}
                  </span>
                </span>

                <button
                  type="button"
                  className="login-remembered-switch"
                  onClick={forgetRememberedUser}
                >
                  Use a different user
                </button>
              </div>
            ) : (
              <InputText
                id="login-username"
                name="username"
                label="Email"
                required
                autoComplete="username"
                value={formData.username}
                error={errors.username}
                clearable
                onChange={(value) => handleChange("username", value)}
              />
            )}

            <InputText
              id="login-password"
              name="password"
              label="Password"
              required
              type="password"
              autoComplete="current-password"
              value={formData.password}
              error={errors.password}
              onChange={(value) => handleChange("password", value)}
            />
            {!remembered && (
              <Checkbox
                label="Remember my email"
                checked={remember}
                onChange={(checked) => setRemember(checked)}
              />
            )}
            <Button
              type="submit"
              label={submitting ? "Signing in..." : "Sign in"}
              variant="primary"
              fullWidth
              loading={submitting}
            />
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
