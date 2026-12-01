import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Button from "@/components/Button";
import Checkbox from "@/components/Checkbox";
import InputText from "@/components/InputText";
import AppNoticeHost from "@/components/AppNoticeHost";
import useLogin from "@/hooks/auth/useLogin";
import { useApp } from "@/context/AppContext";
import { useUI } from "@/context/AppUIContext";
import { isPrivateMode } from "@/lib/privateMode";
import { userInitials } from "@/lib/avatar";

/**
 * LoginPage — split panel. The left panel carries the banner artwork and the
 * MRP wordmark, the right panel centres the logo and credential form.
 *
 * When a user was remembered on this device, their avatar is shown instead of
 * the username field (password only), with a link to sign in as someone else.
 * Example pages stay reachable without signing in, so this is additive.
 */
const LoginPage = () => {
  const navigate = useNavigate();
  const { user, sessionExpired } = useApp();
  const { confirmBox } = useUI();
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

  /*
   * Already signed in → skip the form.
   *
   * Important: do NOT redirect while a sign-in is in flight. `setSession` sets
   * the user mid-login, and redirecting right then mounts the shell before the
   * Menus API has finished writing the menu tree — the sidebar would come up
   * empty until a refresh. We wait for `handleLogin` to load the menus and call
   * its own navigate (the `submitting` guard keeps the shell from mounting
   * early).
   */
  useEffect(() => {
    if (user && !submitting) navigate("/", { replace: true });
  }, [navigate, submitting, user]);

  /**
   * Normal (non-private) windows get a warning before entering the app; private
   * sessions proceed straight away. Resolves `true` when it's safe to continue.
   */
  const confirmNormalWindow = async (action = "continue") => {
    if (await isPrivateMode()) return true;

    return confirmBox({
      title: "You are not in private mode",
      message: `Some features will not show in a normal window. Are you sure you want to ${action}?`,
      confirmText: action === "sign in" ? "Sign in" : "Continue",
      cancelText: "Cancel",
      variant: "warning",
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    if (!(await confirmNormalWindow("sign in"))) return;
    handleLogin();
  };

  /** Guest entry gets the same private-mode guard as signing in. */
  const handleGuestContinue = async () => {
    if (!(await confirmNormalWindow("continue"))) return;
    navigate("/", { replace: true });
  };

  return (
    <div className="login-page login-page-split">
      {/* Full-width app-wide notice bar (offline, unsaved, browser hints). */}
      <AppNoticeHost />

      <div className="login-left">
        <div className="login-left-title">MRP</div>
        <div className="login-left-sub">Material Requirements Planning</div>
        <div className="login-left-sub">Plan, purchase, produce and deliver from one workspace</div>
      </div>

      <div className="login-right">
        <div className="login-card login-card-form">
          <div className="login-right-logo">
            <img
              src={`${import.meta.env.BASE_URL}logo-with-slogan.png`}
              alt="MRP"
              width={220}
              height={128}
            />
          </div>
          <p className="login-subtitle">Use your account to continue.</p>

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

          {/* Submitting the form (Enter in either field) runs the sign-in action. */}
          <form className="login-form" noValidate onSubmit={handleSubmit}>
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
                label="User Id"
                required
                autoComplete="username"
                value={formData.username}
                error={errors.username}
                clearable
                onChange={(value) =>
                  handleChange("username", value)
                }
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
                label="Remember my username"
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

            <Button
              type="button"
              label="Continue without signing in"
              variant="neutral"
              text
              fullWidth
              onClick={handleGuestContinue}
            />
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
