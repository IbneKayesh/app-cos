import { useCallback, useRef, useState } from "react";
import cx from "../lib/cx";

export const formatBytes = (bytes = 0) => {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const size = bytes / 1024 ** index;
  return `${size.toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
};

const matchesAccept = (file, accept) => {
  if (!accept) return true;
  const rules = accept.split(",").map((rule) => rule.trim().toLowerCase()).filter(Boolean);
  const name = file.name.toLowerCase();
  const type = (file.type || "").toLowerCase();

  return rules.some((rule) => {
    if (rule.startsWith(".")) return name.endsWith(rule);
    if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
};

/**
 * FileUpload — drag-and-drop (or click) file picker with a file list.
 *
 *   <FileUpload
 *     accept=".pdf,.csv"
 *     multiple
 *     maxSize={5 * 1024 * 1024}
 *     onChange={(files) => setFiles(files)}
 *   />
 *
 * Values are `File` objects, so `onChange` is ideal for building a FormData.
 * Props: accept, multiple, maxSize (bytes), maxFiles, value, onChange,
 * label, hint, disabled, invalid, hidden, className.
 */
const FileUpload = ({
  accept = null,
  multiple = false,
  maxSize = 0,
  maxFiles = 0,
  value = null,
  onChange = null,
  label = "Drag files here or browse",
  hint = null,
  disabled = false,
  invalid = false,
  hidden = false,
  className = null,
  id,
}) => {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [internalFiles, setInternalFiles] = useState([]);
  const [error, setError] = useState(null);

  const controlled = Array.isArray(value);
  const files = controlled ? value : internalFiles;

  const commit = useCallback(
    (next) => {
      if (!controlled) setInternalFiles(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );

  const addFiles = useCallback(
    (incoming) => {
      const list = Array.from(incoming || []);
      if (list.length === 0) return;

      const rejected = [];
      const accepted = list.filter((file) => {
        if (!matchesAccept(file, accept)) {
          rejected.push(`${file.name} (unsupported type)`);
          return false;
        }
        if (maxSize > 0 && file.size > maxSize) {
          rejected.push(`${file.name} (over ${formatBytes(maxSize)})`);
          return false;
        }
        return true;
      });

      const combined = multiple ? [...files, ...accepted] : accepted.slice(0, 1);
      const limited = maxFiles > 0 ? combined.slice(0, maxFiles) : combined;

      if (maxFiles > 0 && combined.length > maxFiles) {
        rejected.push(`only ${maxFiles} files allowed`);
      }

      setError(
        rejected.length > 0 ? `Skipped: ${rejected.join(", ")}` : null,
      );
      commit(limited);
    },
    [accept, commit, files, maxFiles, maxSize, multiple],
  );

  const removeAt = (index) => {
    setError(null);
    commit(files.filter((_, itemIndex) => itemIndex !== index));
  };

  return (
    <div
      className={cx(
        "file-upload",
        dragging && "is-dragging",
        disabled && "is-disabled",
        invalid && "is-invalid",
        className,
        hidden && "d-none",
      )}
    >
      <div
        className="file-upload-drop"
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(event) => {
          if (disabled) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!disabled) addFiles(event.dataTransfer.files);
        }}
      >
        <span className="file-upload-icon" aria-hidden="true">
          <svg viewBox="0 0 20 20" width="20" height="20" fill="none">
            <path
              d="M10 14V4m0 0L6 8m4-4l4 4M4 14v2h12v-2"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <p className="file-upload-label">{label}</p>
        <p className="file-upload-meta">
          {[
            accept ? `Types: ${accept}` : null,
            maxSize > 0 ? `Max ${formatBytes(maxSize)}` : null,
            maxFiles > 0 ? `Up to ${maxFiles} files` : null,
          ]
            .filter(Boolean)
            .join(" · ") || "Any file type"}
        </p>

        <input
          ref={inputRef}
          id={id}
          type="file"
          className="file-upload-input"
          accept={accept || undefined}
          multiple={multiple}
          disabled={disabled}
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = "";
          }}
        />
      </div>

      {hint && !error && <p className="field-hint">{hint}</p>}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}

      {files.length > 0 && (
        <ul className="file-upload-list">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`} className="file-upload-item">
              <span className="file-upload-file-icon" aria-hidden="true">
                <svg viewBox="0 0 20 20" width="14" height="14" fill="none">
                  <path
                    d="M5 2h6l4 4v12H5z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <path d="M11 2v4h4" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </span>
              <span className="file-upload-info">
                <span className="file-upload-name" title={file.name}>
                  {file.name}
                </span>
                <span className="file-upload-size">{formatBytes(file.size)}</span>
              </span>
              <button
                type="button"
                className="file-upload-remove"
                aria-label={`Remove ${file.name}`}
                disabled={disabled}
                onClick={() => removeAt(index)}
              >
                <svg viewBox="0 0 16 16" width="11" height="11">
                  <path
                    d="M4 4l8 8M12 4l-8 8"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default FileUpload;
