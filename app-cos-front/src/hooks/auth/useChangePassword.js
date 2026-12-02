import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiPost } from "@/utils/api";
import { useApp } from "@/context/AppContext";
import { useUI } from "@/context/AppUIContext";

const emptyForm = (user) => ({
  displayname: user?.name || "",
  username: user?.email || "",
  current_password: "",
  new_password: "",
  confirm_new_password: "",
});

const useChangePassword = () => {
  const navigate = useNavigate();
  const { user, logout } = useApp();
  const { showToast, confirmBox, alertBox, isBusy, setIsBusy } = useUI();
  const [formData, setFormData] = useState(() => emptyForm(user));
  const [formErrors, setFormErrors] = useState({});

  const handleChange = (field, value) => {
    setFormData((previous) => ({ ...previous, [field]: value }));
    setFormErrors((previous) => ({ ...previous, [field]: undefined }));
  };

  const handleSubmit = async () => {
    const errors = {};
    if (!formData.current_password) errors.current_password = "Current password is required.";
    if (!formData.new_password) errors.new_password = "New password is required.";
    else if (formData.new_password.length < 8) {
      errors.new_password = "New password must be at least 8 characters.";
    }
    if (formData.new_password !== formData.confirm_new_password) {
      errors.confirm_new_password = "Passwords do not match.";
    }
    if (formData.current_password && formData.current_password === formData.new_password) {
      errors.new_password = "New password must differ from the current one.";
    }
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const confirmed = await confirmBox({
      title: "Change password",
      message: "Your other sessions will be signed out. Continue?",
      confirmText: "Change password",
      variant: "danger",
    });
    if (!confirmed) return;

    setIsBusy(true);
    try {
      await apiPost("auth/change-password", {
        currentPassword: formData.current_password,
        newPassword: formData.new_password,
      });
      await alertBox({
        title: "Password changed",
        message: "Sign in again with your new password.",
        variant: "success",
        confirmText: "Sign in",
      });
      logout();
      navigate("/login", { replace: true });
    } catch (error) {
      showToast("Could not change password", {
        detail: error.message,
        variant: "danger",
      });
    } finally {
      setIsBusy(false);
    }
  };

  return {
    isBusy,
    pgView: "COS_CHANGE_PASSWORD",
    readOnly: false,
    stopEdit: false,
    formData,
    formErrors,
    handleChange,
    handleSubmit,
  };
};

export default useChangePassword;
