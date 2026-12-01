/**
 * Avatar helpers — shared by the topbar and the login page so a user's picture
 * is derived the same way everywhere.
 */

/** Two-letter initials from a display name ("Md Kayesh" -> "MK"). */
export const userInitials = (name) => {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

/**
 * Normalises a stored image (a byte array, a base64 string or a ready-made
 * data/URL, as sent by `users.USERS_IMAGE`) into something an <img src> takes.
 * Returns null when there is nothing usable.
 */
export const avatarSrc = (image) => {
  if (!image) return null;

  if (Array.isArray(image) && image.length) {
    try {
      const binary = image.map((byte) => String.fromCharCode(byte)).join("");
      return `data:image/png;base64,${window.btoa(binary)}`;
    } catch {
      return null;
    }
  }

  if (typeof image !== "string") return null;
  if (/^(data:|https?:|\/)/i.test(image)) return image;

  return `data:image/png;base64,${image}`;
};

/** Upper bound on a base64 avatar we are willing to keep in localStorage. */
const REMEMBERED_IMAGE_LIMIT = 200_000;

/**
 * Avatar src safe to persist with the remembered login — avatars beyond the
 * limit are dropped rather than blowing up the storage quota.
 */
export const rememberedAvatarSrc = (image) => {
  const src = avatarSrc(image);
  return src && src.length <= REMEMBERED_IMAGE_LIMIT ? src : null;
};
