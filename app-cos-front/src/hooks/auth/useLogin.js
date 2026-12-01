import { useCallback, useState } from "react";
import { apiLogin, apiRequest } from "@/utils/api";
import { useApp } from "@/context/AppContext";
import {
  getRememberedProfile,
  setMenus,
  setMenusLoading,
  setRememberedProfile,
} from "@/utils/storage";
import { rememberedAvatarSrc } from "@/lib/avatar";

/**
 * useLogin — form state + submit logic for the login screen, and the only
 * place the login API is called. On success the response profile is handed to
 * AppContext (`setSession`), which keeps the session in memory + localStorage.
 *
 *   const { formData, errors, formError, submitting, handleChange, handleSubmit } = useLogin();
 */
const useLogin = (onSuccess) => {
  const { setSession } = useApp();
  // Pre-fill the username when it was remembered on this device, so the user
  // only has to type a password.
  const [remembered, setRemembered] = useState(() => getRememberedProfile());
  const [formData, setFormData] = useState(() => ({
    username: getRememberedProfile()?.username || "",
    password: "",
  }));
  const [remember, setRemember] = useState(() =>
    Boolean(getRememberedProfile()?.username),
  );
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  const handleChange = useCallback((field, value) => {
    setFormData((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
  }, []);

  const validate = useCallback(() => {
    const nextErrors = {};
    if (!formData.username.trim())
      nextErrors.username = "Username is required.";
    if (!formData.password) nextErrors.password = "Password is required.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }, [formData]);

  /**
   * Fetches the logged-in user's menu rows and persists them under
   * `utils/storage.js`. The Sidebar renders them straight from storage, so the
   * raw API shape is kept:
   *   MENUS_ID -> id, MENUS_LINKS -> url, MENUS_MNAME -> label,
   *   MENUS_PARNT -> parent, MENUS_ORDER -> order by,
   *   MENUS_ICONS -> icon name resolved from icons/index.jsx.
   */
  const getLoggedUserMenus = useCallback(async () => {
    const endUrl = "v5/auth/staff/get-menus-login";
    //const endUrl = "v1/auth/Staff/Menus";
    // Tell the sidebar a fetch is in progress so it can show a loading state.
    setMenusLoading(true);

    try {
      const response = await apiRequest(endUrl, { body: {} });
      const rows = response?.DynamicData || [];

      // `apiLogin` already persisted the menus that came with the login
      // payload. Only overwrite them with a successful, non-empty result so a
      // failed or empty Menus call can't wipe a working sidebar.
      if (response?.SUCCESS && rows.length > 0) {
        setMenus(rows);
      }

      return rows;
    } finally {
      setMenusLoading(false);
    }
  }, []);

  const handleLogin = useCallback(
    async (event) => {
      event?.preventDefault?.();
      if (submitting || !validate()) return;

      setSubmitting(true);
      setFormError(null);

      try {
        const response = await apiLogin({
          body: { email: formData.username, password: formData.password },
        });

        if (response?.SUCCESS) {
          const profile = response.DynamicData?.[0] || {
            email: formData.username,
          };
          // Persist (or clear) the remembered user for next time, keeping the
          // display name + avatar so the login screen can show them.
          setRememberedProfile(
            remember
              ? {
                  username: formData.username,
                  name:
                    profile.MASTR_UNAME ||
                    profile.USERS_UNAME ||
                    profile.USERS_MASTR ||
                    profile.email ||
                    formData.username,
                  image: rememberedAvatarSrc(profile.USERS_IMAGE),
                }
              : null,
          );
          setRemembered(getRememberedProfile());
          setSession(profile, profile.token);
          await getLoggedUserMenus();
          onSuccess?.(response);
        } else {
          setFormError(response?.MESSAGE || "Unable to sign in.");
        }
      } catch (error) {
        setFormError(error?.message || "Unable to sign in.");
      } finally {
        setSubmitting(false);
      }
    },
    [
      formData,
      getLoggedUserMenus,
      onSuccess,
      remember,
      setSession,
      submitting,
      validate,
    ],
  );

  /** Forget the remembered user and clear the form for a different sign-in. */
  const forgetRememberedUser = useCallback(() => {
    setRememberedProfile(null);
    setRemembered(null);
    setRemember(false);
    setFormData((previous) => ({ ...previous, username: "", password: "" }));
    setErrors({});
    setFormError(null);
  }, []);

  const reset = useCallback(() => {
    setFormData({
      username: getRememberedProfile()?.username || "",
      password: "",
    });
    setErrors({});
    setFormError(null);
  }, []);

  return {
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
    reset,
  };
};

export default useLogin;
