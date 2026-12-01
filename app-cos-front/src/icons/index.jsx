/**
 * Icon set — inline SVG components using `currentColor`.
 * Kept dependency-free and sized with the `size` prop.
 */
const base = (size) => ({
  width: size,
  height: size,
  viewBox: "0 0 20 20",
  fill: "none",
  "aria-hidden": true,
  focusable: false,
});

const stroke = {
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

export const IconSearch = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <circle cx="9" cy="9" r="6" {...stroke} />
    <path d="M13.5 13.5L17 17" {...stroke} />
  </svg>
);

export const IconPlus = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M10 4v12M4 10h12" {...stroke} />
  </svg>
);

export const IconSave = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M4 3h9l3 3v11H4z" {...stroke} />
    <path d="M7 3v5h6V3M7 17v-5h6v5" {...stroke} />
  </svg>
);

export const IconRefresh = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M16 10a6 6 0 11-1.8-4.3" {...stroke} />
    <path d="M16 3v4h-4" {...stroke} />
  </svg>
);

export const IconArrowLeft = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M16 10H4M9 5l-5 5 5 5" {...stroke} />
  </svg>
);

export const IconClose = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M5 5l10 10M15 5L5 15" {...stroke} />
  </svg>
);

export const IconMenu = ({ size = 18, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M3 5h14M3 10h14M3 15h14" {...stroke} />
  </svg>
);

export const IconUser = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <circle cx="10" cy="7" r="3" {...stroke} />
    <path d="M4 17c0-3 2.7-4.5 6-4.5S16 14 16 17" {...stroke} />
  </svg>
);

export const IconBell = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M10 2.6a5 5 0 00-5 5v2.6l-1.6 3.4h13.2L15 10.2V7.6a5 5 0 00-5-5z" {...stroke} />
    <path d="M8 15.5q2 2.4 4 0" {...stroke} />
  </svg>
);

export const IconLogout = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M12 7V4H4v12h8v-3" {...stroke} />
    <path d="M8 10h9M14 7l3 3-3 3" {...stroke} />
  </svg>
);

export const IconHome = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M3 9l7-6 7 6v8H3z" {...stroke} />
    <path d="M8 17v-5h4v5" {...stroke} />
  </svg>
);

export const IconTrash = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M4 6h12M8 6V4h4v2M6 6l1 11h6l1-11" {...stroke} />
  </svg>
);

export const IconCheck = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M4 10.5l4 4 8-9" {...stroke} />
  </svg>
);

export const IconEye = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M2 10s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6z" {...stroke} />
    <circle cx="10" cy="10" r="2.5" {...stroke} />
  </svg>
);

export const IconEdit = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M13 3l4 4-9 9H4v-4z" {...stroke} />
    <path d="M11 5l4 4" {...stroke} />
  </svg>
);

export const IconChevronDown = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M5 8l5 5 5-5" {...stroke} />
  </svg>
);

export const IconChevronRight = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M8 5l5 5-5 5" {...stroke} />
  </svg>
);

export const IconInfo = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <circle cx="10" cy="10" r="7.2" {...stroke} />
    <path d="M10 9v5" {...stroke} />
    <path d="M10 6.4v.1" {...stroke} />
  </svg>
);

export const IconLock = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <rect x="4.5" y="8.5" width="11" height="7.5" rx="1.6" {...stroke} />
    <path d="M7 8.5V6.8a3 3 0 016 0v1.7" {...stroke} />
  </svg>
);

export const IconSettings = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <circle cx="10" cy="10" r="2.4" {...stroke} />
    <path
      d="M10 2.6v2.2M10 15.2v2.2M2.6 10h2.2M15.2 10h2.2M4.8 4.8l1.5 1.5M13.7 13.7l1.5 1.5M15.2 4.8l-1.5 1.5M6.3 13.7l-1.5 1.5"
      {...stroke}
    />
  </svg>
);

export const IconDownload = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M10 3v9M6.5 8.5L10 12l3.5-3.5" {...stroke} />
    <path d="M4 15h12" {...stroke} />
  </svg>
);

export const IconClock = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <circle cx="10" cy="10" r="7" {...stroke} />
    <path d="M10 6v4.2l2.6 1.6" {...stroke} />
  </svg>
);

export const IconFolder = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M3 6.5A1.5 1.5 0 014.5 5h3l1.6 2h5.9A1.5 1.5 0 0116.5 8.5v6A1.5 1.5 0 0115 16H4.5A1.5 1.5 0 013 14.5z" {...stroke} />
  </svg>
);

export const IconCart = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M2.5 4h2l2 9h9l2-6H6.2" {...stroke} />
    <circle cx="8" cy="16.2" r="1.3" {...stroke} />
    <circle cx="14" cy="16.2" r="1.3" {...stroke} />
  </svg>
);

export const IconUsers = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <circle cx="8" cy="7" r="2.8" {...stroke} />
    <path d="M2.8 16c0-2.7 2.4-4.2 5.2-4.2s5.2 1.5 5.2 4.2" {...stroke} />
    <path d="M13.6 5.2a2.6 2.6 0 010 4.6M14.6 11.6c1.6.5 2.6 1.6 2.6 3.4" {...stroke} />
  </svg>
);

export const IconCalendar = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <rect x="3" y="4.5" width="14" height="12" rx="2" {...stroke} />
    <path d="M3 8.5h14M7 3v3M13 3v3" {...stroke} />
  </svg>
);

export const IconChart = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M3 16.5h14" {...stroke} />
    <path d="M5.5 14l3.2-3.6 2.6 2.2 3.7-4.6" {...stroke} />
  </svg>
);

export const IconExternal = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M11 3.5h5.5V9" {...stroke} />
    <path d="M16.5 3.5L10 10" {...stroke} />
    <path d="M14 12v3.5A1.5 1.5 0 0112.5 17h-8A1.5 1.5 0 013 15.5v-8A1.5 1.5 0 014.5 6H8" {...stroke} />
  </svg>
);

export const IconChevronUp = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M5 12l5-5 5 5" {...stroke} />
  </svg>
);

/** Enter full screen — corner brackets pointing outwards. */
export const IconExpand = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M4.5 8V4.5H8" {...stroke} />
    <path d="M12 4.5h3.5V8" {...stroke} />
    <path d="M15.5 12v3.5H12" {...stroke} />
    <path d="M8 15.5H4.5V12" {...stroke} />
  </svg>
);

/** Exit full screen — the same corners folded inwards. */
export const IconCompress = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M9 4v5H4" {...stroke} />
    <path d="M11 4v5h5" {...stroke} />
    <path d="M16 11h-5v5" {...stroke} />
    <path d="M4 11h5v5" {...stroke} />
  </svg>
);

export const IconPrinter = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M6.5 8V3.5h7V8" {...stroke} />
    <rect x="3" y="8" width="14" height="6.5" rx="1.5" {...stroke} />
    <path d="M6.5 12.5h7v4h-7z" {...stroke} />
  </svg>
);

export const IconFilter = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M3.2 4.5h13.6l-5.3 6.3V16l-3-1.7v-3.5z" {...stroke} />
  </svg>
);

export const IconUpload = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M10 13V4M6.5 7.5L10 4l3.5 3.5" {...stroke} />
    <path d="M4 15.5h12" {...stroke} />
  </svg>
);

/** Warning — triangle with an exclamation. */
export const IconWarning = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M10 3.2L2.6 16.2h14.8z" {...stroke} />
    <path d="M10 8.2v3.6" {...stroke} />
    <path d="M10 14.1v.1" {...stroke} />
  </svg>
);

export const IconCheckCircle = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <circle cx="10" cy="10" r="7.2" {...stroke} />
    <path d="M6.8 10.2l2.3 2.3 4.1-4.6" {...stroke} />
  </svg>
);

export const IconXCircle = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <circle cx="10" cy="10" r="7.2" {...stroke} />
    <path d="M7.4 7.4l5.2 5.2M12.6 7.4l-5.2 5.2" {...stroke} />
  </svg>
);

/** Sort — an up and a down arrow. */
export const IconSort = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M6.5 5v10M3.8 12.2l2.7 2.8 2.7-2.8" {...stroke} />
    <path d="M13.5 15V5M10.8 7.8L13.5 5l2.7 2.8" {...stroke} />
  </svg>
);

export const IconMail = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <rect x="2.5" y="4.5" width="15" height="11" rx="1.8" {...stroke} />
    <path d="M3.5 6.2l6.5 4.5 6.5-4.5" {...stroke} />
  </svg>
);

export const IconPhone = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M6.6 3.5l2 3-1.6 1.6a11 11 0 004.9 4.9l1.6-1.6 3 2-1.4 2.3a2 2 0 01-2.3.8A14 14 0 014.5 7.2a2 2 0 01.8-2.3z" {...stroke} />
  </svg>
);

export const IconLocation = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M10 17.2s5-4.5 5-8.2a5 5 0 10-10 0c0 3.7 5 8.2 5 8.2z" {...stroke} />
    <circle cx="10" cy="9" r="1.9" {...stroke} />
  </svg>
);

export const IconMinus = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M4 10h12" {...stroke} />
  </svg>
);

export const IconStar = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path
      d="M10 3l2.2 4.5 4.9.7-3.5 3.4.8 4.9L10 14.2l-4.4 2.3.8-4.9L2.9 8.2l4.9-.7z"
      {...stroke}
    />
  </svg>
);

/** More actions — three vertical dots. */
export const IconMoreVertical = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <circle cx="10" cy="5" r="1.3" fill="currentColor" />
    <circle cx="10" cy="10" r="1.3" fill="currentColor" />
    <circle cx="10" cy="15" r="1.3" fill="currentColor" />
  </svg>
);

export const IconCopy = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <rect x="7" y="7" width="9.5" height="9.5" rx="1.6" {...stroke} />
    <path d="M4.5 12.8A1.6 1.6 0 013 11.2V4.6A1.6 1.6 0 014.6 3h6.6a1.6 1.6 0 011.6 1.5" {...stroke} />
  </svg>
);

export const IconLink = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M8.4 11.6l3.2-3.2" {...stroke} />
    <path d="M7.3 12.6l-1.4 1.4a2.7 2.7 0 01-3.8-3.8l2-2a2.7 2.7 0 013.8 0" {...stroke} />
    <path d="M12.7 7.4l1.4-1.4a2.7 2.7 0 013.8 3.8l-2 2a2.7 2.7 0 01-3.8 0" {...stroke} />
  </svg>
);

export const IconUndo = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M4 9h7.5a4 4 0 010 8H8" {...stroke} />
    <path d="M7 6L4 9l3 3" {...stroke} />
  </svg>
);

export const IconFile = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M5 3h6l4 4v10H5z" {...stroke} />
    <path d="M11 3v4h4" {...stroke} />
  </svg>
);

export const IconImage = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <rect x="3" y="4" width="14" height="12" rx="2" {...stroke} />
    <circle cx="7.5" cy="8.4" r="1.3" {...stroke} />
    <path d="M4 14l4-4 3 3 2-2 3 3" {...stroke} />
  </svg>
);

export const IconBarcode = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M3.5 4.5v11M6 4.5v11M8.2 4.5v11M10.6 4.5v11M13 4.5v11M15 4.5v11M16.8 4.5v11" {...stroke} />
  </svg>
);

export const IconCalculator = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <rect x="4.5" y="2.5" width="11" height="15" rx="2" {...stroke} />
    <rect x="6.8" y="4.8" width="6.4" height="2.6" rx="0.6" {...stroke} />
    <path
      d="M7.2 10.2h.01M10 10.2h.01M12.8 10.2h.01M7.2 13.2h.01M10 13.2h.01M12.8 13.2h.01"
      {...stroke}
    />
  </svg>
);

export const IconChevronLeft = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M12 5l-5 5 5 5" {...stroke} />
  </svg>
);

export const IconArrowRight = ({ size = 16, ...rest }) => (
  <svg {...base(size)} {...rest}>
    <path d="M4 10h12M11 5l5 5-5 5" {...stroke} />
  </svg>
);

/**
 * IconLogo — MRP monogram (Material Requirements Planning).
 * Draws the M / R / P letterforms with strokes using `currentColor`, so the
 * mark takes its colour from CSS (e.g. the .topbar-brand-mark tile) and stays
 * crisp at any size.
 */
export const IconLogo = ({ size = 18, ...rest }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    aria-hidden="true"
    focusable="false"
    {...rest}
  >
    <g
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* M */}
      <path d="M2.6 15V5.2L5 10.1 7.4 5.2V15" />
      {/* R */}
      <path d="M8.6 15V5.2H11.2A2.2 2.2 0 0 1 11.2 9.6H8.6M11 9.7 13.4 15" />
      {/* P */}
      <path d="M14.6 15V5.2H17.2A2.2 2.2 0 0 1 17.2 9.6H14.6" />
    </g>
  </svg>
);
