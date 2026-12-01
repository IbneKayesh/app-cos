import PageCard, {
  PageCardHeader,
  PageCardTitle,
  PageCardActions,
  PageCardBody,
  PageSection,
} from "@/components/PageCard";
import Breadcrumb from "@/components/Breadcrumb";
import Button from "@/components/Button";
import { IconSave } from "@/icons";
import InputText from "@/components/InputText";
import InputLabel from "@/components/InputLabel";
import Chip from "@/components/Chip";
import useChangePassword from "@/hooks/auth/useChangePassword";

const ChangePasswordPage = () => {
  const {
    isBusy,
    pgView,
    readOnly,
    stopEdit,
    formData,
    formErrors,
    //others
    handleChange,
    handleSubmit,
  } = useChangePassword();

  return (
    <div className="stack">
      <Breadcrumb
        items={[
          { label: "Home", to: "/" },
          { label: "Security", to: "" },
          { label: "Current User", to: "" },
          { label: "Password", to: "" },
          { label: "Change Password" },
        ]}
      />
      <PageCard>
        <PageCardHeader>
          <PageCardTitle
            title={"Security"}
            subtitle={"Change Password"}
          ></PageCardTitle>
          <PageCardActions>
            <Button
              label="Submit"
              icon={<IconSave />}
              variant="success"
              onClick={handleSubmit}
            />
          </PageCardActions>
        </PageCardHeader>
        <PageCardBody>
          <div className="page-wrap">
            <PageSection
              title={[
                "Home",
                "Security",
                "Current User",
                "Password",
                "Change Password",
              ]}
            >
              <div className="grid">
                <div className="col-span-3">
                  <InputLabel
                    label="Display Name"
                    value={formData.displayname}
                    placeholder="Logged User Display Name"
                  />
                  <InputLabel
                    label="User Name"
                    value={formData.username}
                    placeholder="Logged User Name"
                  />
                  <InputText
                    label="Current Password"
                    value={formData.current_password}
                    onChange={(value) => handleChange("current_password", value)}
                    required={true}
                    error={formErrors.current_password}
                    placeholder="Enter Current Password"
                  />
                  <InputText
                    label="New Password"
                    value={formData.new_password}
                    onChange={(value) => handleChange("new_password", value)}
                    required={true}
                    error={formErrors.new_password}
                    placeholder="Enter New Password"
                  />
                  <InputText
                    label="Confirm Password"
                    value={formData.confirm_new_password}
                    onChange={(value) =>
                      handleChange("confirm_new_password", value)
                    }
                    required={true}
                    error={formErrors.confirm_new_password}
                    placeholder="Enter Confirm Password"
                  />
                </div>
              </div>
            </PageSection>

            <div className="col-span-12 mt-6">
              <Chip
                label="These password changes will affect all web applications
                integrated with the ERP system."
                severity="error"
              ></Chip>
            </div>
          </div>
        </PageCardBody>
      </PageCard>
    </div>
  );
};

export default ChangePasswordPage;
