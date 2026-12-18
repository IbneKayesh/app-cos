const STATUS_OPTIONS = [
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
  { value: "Stopped", label: "Stopped" },
  { value: "Closed", label: "Closed" },
];

const MONTH_OPTIONS = [
  { value: "1", label: "January" },
  { value: "2", label: "February" },
  { value: "3", label: "March" },
  { value: "4", label: "April" },
  { value: "5", label: "May" },
  { value: "6", label: "June" },
  { value: "7", label: "July" },
  { value: "8", label: "August" },
  { value: "9", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

const PRODUCT_CATEGORY_OPTIONS = [
  { value: "SAVINGS", label: "Savings" },
  { value: "DPS", label: "DPS" },
  { value: "FDR", label: "FDR" },
  { value: "LOAN", label: "Loan" },
];

const MEMBER_GROUP_OPTIONS = [
  { value: "Member", label: "Member" },
  { value: "Employee", label: "Employee" },
  { value: "Cash", label: "Cash" },
  { value: "Bank", label: "Bank" },
];

const MEMBER_ROLE_OPTIONS = [
  { value: "Member", label: "Member", group: "Member" },
  { value: "Users", label: "Users", group: "Employee" },
  { value: "Admin", label: "Admin", group: "Employee" },
  { value: "Super Admin", label: "Super Admin", group: "Employee" },
  { value: "Guest", label: "Guest", group: "Cash" },
  { value: "Guest", label: "Guest", group: "Bank" },
];

const GENDER_OPTIONS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

const SAVINGS_TRN_TYPE_OPTIONS = [
  { value: "Collection", label: "Collection" },
  { value: "Withdrawal", label: "Withdrawal" },
];

const EMPLOYEE_TRN_TYPE_OPTIONS = [
  { value: "Day Opening", label: "Day Opening" },
  { value: "Day Closing", label: "Day Closing" },
];

const BOOL_OPTIONS = [
  { value: "true", label: "Yes" },
  { value: "false", label: "No" },
];

export {
  STATUS_OPTIONS,
  MONTH_OPTIONS,
  PRODUCT_CATEGORY_OPTIONS,
  MEMBER_GROUP_OPTIONS,
  MEMBER_ROLE_OPTIONS,
  GENDER_OPTIONS,
  SAVINGS_TRN_TYPE_OPTIONS,
  EMPLOYEE_TRN_TYPE_OPTIONS,
  BOOL_OPTIONS,
};
