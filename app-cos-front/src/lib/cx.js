/**
 * Joins class names, dropping any falsy value.
 * Shared by every component in src/components.
 */
const cx = (...values) => values.filter(Boolean).join(" ");

export default cx;
