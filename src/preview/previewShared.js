import {
  IconBehance,
  IconCodepen,
  IconDribbble,
  IconFacebook,
  IconGithub,
  IconGlobe,
  IconInstagram,
  IconLinkedin,
  IconStackOverflow,
  IconTwitter,
  IconYoutube,
} from "naytak-react-ui";

/** Platform id -> icon component map (non-component module for fast refresh). */
export const PLATFORM_ICONS = {
  github: IconGithub,
  linkedin: IconLinkedin,
  twitter: IconTwitter,
  instagram: IconInstagram,
  facebook: IconFacebook,
  youtube: IconYoutube,
  dribbble: IconDribbble,
  behance: IconBehance,
  codepen: IconCodepen,
  stackoverflow: IconStackOverflow,
  website: IconGlobe,
};

/** Two-letter initials from a name. */
export function getInitials(name) {
  return (name || "?")
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
