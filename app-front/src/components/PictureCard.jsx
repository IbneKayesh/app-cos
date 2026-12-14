import { useState } from 'react';
import { IconUser } from '@/icons/index.jsx';

/**
 * Passport size photo card (35 x 45 mm, 7:9).
 *
 *   <PictureCard src="/photo.jpg" name="Karim Ahmed" detail="M-1001" />
 *
 * Without `src`, or when the image fails to load, it shows the initials, or a
 * user icon when there is no name. `size` is the frame width in pixels and is
 * 'sm' (72), 'md' (96), 'lg' (128) or 'xl' (160).
 */
export default function PictureCard({
  src,
  name = '',
  detail,
  size = 'md',
  className = '',
}) {
  const [failed, setFailed] = useState(false);

  const widths = { sm: 72, md: 96, lg: 128, xl: 160 };
  const width = widths[size] || widths.md;
  const height = Math.round((width * 45) / 35);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const showImage = src && !failed;

  return (
    <figure className={`picture-card ${className}`.trim()}>
      <div className="picture-frame" style={{ width, height }}>
        {showImage ? (
          <img
            src={src}
            alt={name ? `Photo of ${name}` : 'Photo'}
            className="picture-img"
            onError={() => setFailed(true)}
          />
        ) : (
          <span className="picture-fallback">
            {initials || <IconUser size={Math.round(width / 3)} />}
          </span>
        )}
      </div>

      {(name || detail) && (
        <figcaption className="picture-meta">
          {name && <strong className="picture-name">{name}</strong>}
          {detail && <small className="picture-detail">{detail}</small>}
        </figcaption>
      )}
    </figure>
  );
}
