import { FaFacebookF, FaInstagram, FaLinkedinIn, FaWhatsapp, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { FiBox, FiCalendar, FiDroplet, FiStar, FiSun, FiTruck } from "react-icons/fi";
import { LuLeaf, LuShieldCheck } from "react-icons/lu";

// Keys are stored in the database: keep them stable.
export const FEATURE_ICONS = {
  sun: FiSun,
  shield: LuShieldCheck,
  box: FiBox,
  calendar: FiCalendar,
  leaf: LuLeaf,
  drop: FiDroplet,
  truck: FiTruck,
  star: FiStar,
};

export const SOCIAL_ICONS = {
  facebook: FaFacebookF,
  linkedin: FaLinkedinIn,
  instagram: FaInstagram,
  youtube: FaYoutube,
  x: FaXTwitter,
  whatsapp: FaWhatsapp,
};
