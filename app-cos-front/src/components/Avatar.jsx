import cx from "../lib/cx";
import { avatarSrc, userInitials } from "../lib/avatar";
import { IconUser } from "../icons";

/**
 * Avatar — a user's picture, falling back to their initials and then to a
 * generic icon, so every screen derives a user chip the same way.
 *
 *   <Avatar user={user} name={displayName} />                  // 36px
 *   <Avatar user={user} name={displayName} size="lg" />        // 46px
 *   <Avatar user={user} name={displayName} size="sm" onDark /> // topbar tint
 *
 * `src` may be passed when the picture is already resolved (see lib/avatar.js).
 *
 * Props: user, name, src, size (sm|md|lg), onDark, iconSize, hidden, className.
 */
const Avatar = ({
  user = null,
  name = null,
  src: srcProp = null,
  size = "md",
  onDark = false,
  iconSize = 16,
  hidden = false,
  className = null,
  ...rest
}) => {
  const label =
    name || user?.MASTR_UNAME || user?.USERS_UNAME || user?.USERS_MASTR || user?.USERS_ID || "";
  const src = srcProp || avatarSrc(user?.USERS_IMAGE);

  return (
    <span
      className={cx(
        "avatar",
        `avatar-${size}`,
        onDark && "avatar-on-dark",
        className,
        hidden && "d-none",
      )}
      aria-hidden="true"
      {...rest}
    >
      {src ? (
        <img className="avatar-img" src={src} alt="" />
      ) : user ? (
        userInitials(label)
      ) : (
        <IconUser size={iconSize} />
      )}
    </span>
  );
};

export default Avatar;
