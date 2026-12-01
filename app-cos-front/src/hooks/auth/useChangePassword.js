import { useState } from "react";
import { useUI } from "@/context/AppUIContext";
import { useNotifications } from "@/context/NotificationContext";
import { useEffect } from "react";
import { apiRequest } from "@/utils/api";
import validate, { generateDataModel } from "@/models/validator";
import { useApp } from "@/context/AppContext";
import { generateGuid } from "@/utils/guid.js";
import {
  formatDateForOracle,
  formatCalendarDate,
  formatDateForNetCoreAPI,
  formatDateTime,
} from "@/utils/datetime";
import change_password from "@/models/change_password.json";
const dataModel = generateDataModel(change_password);

const useChangePassword = () => {
  const { showToast, confirmBox, alertBox, isBusy, setIsBusy } = useUI();
  const { displayName, user, isAuthenticated, loginAt } = useApp();
  const { addNotification } = useNotifications();
  const [pgView, setPgView] = useState("SYS_VW_LST_1");
  const [readOnly, setReadOnly] = useState(false);
  const [stopEdit, setStopEdit] = useState(false);
  const [formData, setFormData] = useState(dataModel);
  const [listDataItem, setListDataItem] = useState([]);
  const [formErrors, setFormErrors] = useState({});

  //others
  //modal

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      username: user.USERS_ID,
      displayname: user.USERS_UNAME,
    }));
  }, []);

  //=-=-=-=-=-=-=-=-=-=-=-=-START CUSTOM-=-=-=-=-=-=-=-=-=-=-=-=

  //=-=-=-=-=-=-=-=-=-=-=-=-END CUSTOM-=-=-=-=-=-=-=-=-=-=-=-=
  const handleChange = async (f, v) => {
    setFormData((prev) => ({ ...prev, [f]: v }));
    const newErrors = validate({ ...formData, [f]: v }, change_password);
    setFormErrors(newErrors);
  };

  const handleSubmit = async () => {
    try {
      const newErrors = validate(formData, change_password);
      setFormErrors(newErrors);

      if (Object.keys(newErrors).length > 0) {
        return;
      }
      if (formData.current_password === formData.new_password) {
        showToast(`New and Old password cannot be the same`, {
          type: "warning",
        });
        return;
      }

      if (formData.new_password.length < 6) {
        showToast("New Password must be at least 6 characters long!", {
          type: "warning",
        });
        return;
      }

      if (formData.new_password !== formData.confirm_new_password) {
        showToast("Confirm New Password does not match with New Password!", {
          type: "warning",
        });
        return;
      }

      const confirmation = await confirmBox({
        title: "Change Password",
        message: `Are you sure want to change login password?`,
        confirmText: "Continue",
        variant: "danger",
      });
      if (!confirmation) return;

      const reqBody = {
        EmpID: formData.username,
        UserPrevPass: formData.current_password,
        UserPassw: formData.new_password, // <-- FIXED
      };

      //console.log(reqBody);
      //return;
      setIsBusy(true);

      const url =
        "https://cssap.citygroupbd.com/acmsapi/api/usersetup/changepassword";

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(reqBody), // <-- FIXED
      });

      const text = await response.text();

      //console.log("HTTP status:", response.status);
      //console.log("Raw response:", text);

      let data = {};

      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = { message: text };
      }

      //console.log("Response:", data);

      if (!response.ok) {
        throw new Error(
          data?.message || `Request failed with status ${response.status}`,
        );
      }

      //const rows = resp?.DynamicData || [];
      alertBox({
        title: "Change Password",
        message: data?.message || "Password updated successfully",
        variant: "info",
        confirmText: "Got it",
      });

      addNotification({
        title: "Change Password",
        message: data?.message || "Password updated successfully",
        variant: "info",
        link: "/",
      });
      setFormData((prev) => ({
        ...prev,
        current_password: "",
        new_password: "",
        confirm_new_password: "",
      }));
    } catch (error) {
    } finally {
      setIsBusy(false);
    }
  };

  //=-=-=-=-=-=-=-=-=-=-=-=-START CUSTOM-=-=-=-=-=-=-=-=-=-=-=-=

  //=-=-=-=-=-=-=-=-=-=-=-=-END CUSTOM-=-=-=-=-=-=-=-=-=-=-=-=

  return {
    isBusy,
    pgView,
    readOnly,
    stopEdit,
    formData,
    formErrors,
    //others
    handleChange,
    handleSubmit,
  };
};
export default useChangePassword;
