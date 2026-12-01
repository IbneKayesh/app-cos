const currentDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = (today.getMonth() + 1).toString().padStart(2, "0");
  const day = today.getDate().toString().padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const currentDateTime = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = (now.getMonth() + 1).toString().padStart(2, "0");
  const dd = now.getDate().toString().padStart(2, "0");
  const hh = now.getHours().toString().padStart(2, "0");
  const min = now.getMinutes().toString().padStart(2, "0");
  const ss = now.getSeconds().toString().padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
};

const formatDate = (date) => {
  if (!date) return "";
  // Check if it's already a JS Date object
  let d = date;
  if (typeof date === "string") {
    // If it's a full ISO string (has T), Date constructor handles it usually.
    // If it's pure YYYY-MM-DD, splitting is safer to avoid timezone shift.
    if (date.includes("T")) {
      d = new Date(date);
    } else {
      const [year, month, day] = date.split("-");
      return `${day}-${month}-${year}`;
    }
  } else if (!(date instanceof Date)) {
    return "";
  }

  // If it ended up as a Date object from ISO string
  if (isNaN(d.getTime())) return "";

  const day = d.getDate().toString().padStart(2, "0");
  const month = (d.getMonth() + 1).toString().padStart(2, "0");
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
};

const formatDateTimeForAPI = (date) => {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";

  const day = d.getDate().toString().padStart(2, "0");
  const month = (d.getMonth() + 1).toString().padStart(2, "0");
  const year = d.getFullYear();
  const hh = d.getHours().toString().padStart(2, "0");
  const min = d.getMinutes().toString().padStart(2, "0");
  const ss = d.getSeconds().toString().padStart(2, "0");

  return `${year}-${month}-${day} ${hh}:${min}:${ss}`;
};

function isValid24HourTime(time) {
  // ^ start
  // (?:[0-1]\d|2\d) → hours: 00–29
  // : → separator
  // [0-5]\d → minutes: 00–59
  // : → separator
  // [0-5]\d → seconds: 00–59
  // $ end
  const regex = /^(?:[0-1]\d|2\d):[0-5]\d:[0-5]\d$/;
  return regex.test(time);
}

const formatMinutesToHHMM = (minutes) => {
  if (minutes == null) return "00:00";

  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;

  // Pad with leading zero
  const paddedHrs = String(hrs).padStart(2, "0");
  const paddedMins = String(mins).padStart(2, "0");

  return `${paddedHrs}:${paddedMins}`;
};

function getCurrentYear() {
  return new Date().getFullYear();
}

//v5
//use it in JSON object PKG/SP - for date only
function formatDateForOracle(date) {
  if (!date) {
    return null;
  }
  const d = new Date(date);

  if (Number.isNaN(d.getTime())) {
    throw new Error("Invalid date");
  }

  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();

  return `${day}/${month}/${year}`;
}

const formatCalendarDate = (value) => {
  if (!value) return null;

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
    const [d, m, y] = value.split("/");
    return `${y}-${m}-${d}`;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid date");
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

function getRelativeDays(date) {
  if (!date) return null;

  const now = new Date();
  const inputDate = new Date(date);

  const diffMs = now - inputDate;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 1) {
    return "Today";
  }

  if (diffDays <= 30) {
    return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  }

  const months = Math.floor(diffDays / 30);

  if (months < 12) {
    return `${months} month${months > 1 ? "s" : ""} ago`;
  }

  const years = Math.floor(months / 12);
  return `${years} year${years > 1 ? "s" : ""} ago`;
}

const formatDateForNetCoreAPI = (date) => {
  if (!date) return null;

  let d = date;
  // If it's a string and looks like an ISO date, parse it
  if (typeof date === "string" && date.includes("T")) {
    d = new Date(date);
  }

  // If it's a Date object (or became one), convert to YYYY-MM-DD using local time
  if (d instanceof Date && !isNaN(d.getTime())) {
    const year = d.getFullYear();
    const month = (d.getMonth() + 1).toString().padStart(2, "0");
    const day = d.getDate().toString().padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  // If it's already a string (and didn't contain T), assume it's correct or return as is
  return date;
};

const formatDateTime = (date) => {
  if (!date) return "";

  const d = new Date(date);
  if (isNaN(d.getTime())) return "";

  const day = d.getDate().toString().padStart(2, "0");
  const month = (d.getMonth() + 1).toString().padStart(2, "0");
  const year = d.getFullYear();
  const hh = d.getHours().toString().padStart(2, "0");
  const min = d.getMinutes().toString().padStart(2, "0");
  const ss = d.getSeconds().toString().padStart(2, "0");

  return `${day}-${month}-${year} ${hh}:${min}:${ss}`;
};

/** "12 min ago" / "2 hr ago" / "3 d ago" / "22 Sep 2026". */
const formatRelativeTime = (value) => {
  const time = new Date(value).getTime();
  if (!Number.isFinite(time)) return "";

  const diff = Date.now() - time;
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < minute) return "Just now";
  if (diff < hour) return `${Math.floor(diff / minute)} min ago`;
  if (diff < day) return `${Math.floor(diff / hour)} hr ago`;
  if (diff < 7 * day) return `${Math.floor(diff / day)} d ago`;

  return new Date(value).toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/**
 * Home-page formatting helpers. Accept a Date, an ISO string or a timestamp;
 * anything invalid yields a placeholder instead of "Invalid Date".
 */
const toDate = (value) => {
  const date = value instanceof Date ? value : new Date(value ?? Date.now());
  return Number.isNaN(date.getTime()) ? null : date;
};

/** "14:07:32" — ticking clock, 24 hour. */
const formatClock = (value = new Date()) => {
  const date = toDate(value);
  if (!date) return "--:--:--";
  return date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
};

/** "25 Sep 2026". */
const formatShortDate = (value = new Date()) => {
  const date = toDate(value);
  if (!date) return "—";
  return date.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/** "Friday, 25 September 2026". */
const formatLongDate = (value = new Date()) => {
  const date = toDate(value);
  if (!date) return "—";
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

function getRemainingDays(expiryDate) {
  const now = new Date();
  const expiry = new Date(expiryDate);

  const diffMs = expiry - now;

  if (diffMs <= 0) {
    return "Expired";
  }

  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 30) {
    return `${diffDays} day${diffDays > 1 ? "s" : ""}`;
  }

  const months = Math.floor(diffDays / 30);

  if (months < 12) {
    return `${months} month${months > 1 ? "s" : ""}`;
  }

  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;

  if (remainingMonths === 0) {
    return `${years} year${years > 1 ? "s" : ""}`;
  }

  return `${years} year${years > 1 ? "s" : ""} ${remainingMonths} month${remainingMonths > 1 ? "s" : ""}`;
}

const noOfDays = (fromdate, todate) => {
  if (!fromdate || !todate) return null;

  const start = new Date(fromdate);
  const end = new Date(todate);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;

  const diffTime = end - start;
  const diffDays = diffTime / (1000 * 60 * 60 * 24);

  return Math.floor(diffDays) + 1; // or Math.ceil depending on your need
};

const addDays = (dateString, days) => {
  const date = new Date(`${dateString}T00:00:00`);
  date.setDate(date.getDate() + days);

  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const CurrentYYYYMMDDHHMM = (extendDays = 0) => {
  const now = new Date();

  now.setDate(now.getDate() + extendDays);

  return (
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ` +
    `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
  );
};

//use it in JSON object PKG/SP - for date and time
function formatDateTimeForOracle(date) {
  if (!date) {
    return null;
  }

  const d = new Date(date);

  if (Number.isNaN(d.getTime())) {
    throw new Error("Invalid date");
  }

  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();

  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const seconds = String(d.getSeconds()).padStart(2, "0");

  return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
}

export {
  currentDate,
  currentDateTime,
  formatDate,
  formatDateTime,
  formatDateForNetCoreAPI,
  formatDateTimeForAPI,
  isValid24HourTime,
  formatMinutesToHHMM,
  noOfDays,
  getCurrentYear,
  getRelativeDays,
  getRemainingDays,
  formatDateForOracle,
  formatCalendarDate,
  formatRelativeTime,
  formatClock,
  formatShortDate,
  formatLongDate,
  addDays,
  CurrentYYYYMMDDHHMM,
  formatDateTimeForOracle
};
