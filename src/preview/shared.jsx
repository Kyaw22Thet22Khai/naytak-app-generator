import { IconGlobe } from "naytak-react-ui";
import { PLATFORM_ICONS, getInitials } from "./previewShared.js";

export function SocialIcon({ platform, size = 18 }) {
  const Icon = PLATFORM_ICONS[platform] || IconGlobe;
  return <Icon size={size} />;
}

/** Avatar image with an initials fallback. */
export function Avatar({ name, src, className, fallbackClassName }) {
  if (src) return <img className={className} src={src} alt={name} />;
  return (
    <div className={fallbackClassName || className} aria-hidden="true">
      {getInitials(name)}
    </div>
  );
}

/** Wide hero/cover banner image (renders nothing when there's no source). */
export function Banner({ src, className }) {
  if (!src) return null;
  return <img className={className} src={src} alt="" aria-hidden="true" />;
}

/** Horizontal list of social links. */
export function SocialLinks({ socials, listClass, itemClass, iconSize = 18 }) {
  if (!socials?.length) return null;
  return (
    <div className={listClass}>
      {socials.map((s, i) => (
        <a
          key={i}
          className={itemClass}
          href={s.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${s.platform}`}>
          <SocialIcon platform={s.platform} size={iconSize} />
        </a>
      ))}
    </div>
  );
}
