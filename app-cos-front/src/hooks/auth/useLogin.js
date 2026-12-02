import { useCallback, useState } from "react";
import { apiLogin } from "@/utils/api";
import { useApp } from "@/context/AppContext";
import {
  getRememberedProfile,
  setMenus,
  setRememberedProfile,
  setStorageData,
} from "@/utils/storage";
import { buildCosMenus } from "@/lib/cosMenus";

/**
 * useLogin — form state + submit logic for the login screen.
 *
 * On success the API session is stored through AppContext and the COS menu is
 * generated from the permissions the API returned.
 */
const useLogin = (onSuccess) => {
  const { setSession } = useApp();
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
    if (!formData.username.trim()) nextErrors.username = "Email is required.";
    if (!formData.password) nextErrors.password = "Password is required.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }, [formData]);

  const handleLogin = useCallback(
    async (event) => {
      event?.preventDefault?.();
      if (submitting || !validate()) return;

      setSubmitting(true);
      setFormError(null);

      try {
        const response = await apiLogin({
          email: formData.username.trim(),
          password: formData.password,
        });

        if (!response?.accessToken || !response?.user) {
          setFormError("Unable to sign in.");
          return;
        }

        const profile = {
          ...response.user,
          permissions: response.permissions || [],
          roles: response.roles || [],
          society: response.society || null,
          branchId: response.branchId || null,
        };

        setStorageData({ refresh_token: response.refreshToken || null });
        setRememberedProfile(
          remember
            ? {
                username: formData.username.trim(),
                name: profile.name || formData.username.trim(),
                image: null,
              }
            : null,
        );
        setRemembered(getRememberedProfile());
        setSession(profile, response.accessToken);
        setMenus(buildCosMenus(response.permissions));
        onSuccess?.(response);
      } catch (error) {
        setFormError(error?.message || "Unable to sign in.");
      } finally {
        setSubmitting(false);
      }
    },
    [formData, onSuccess, remember, setSession, submitting, validate],
  );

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
