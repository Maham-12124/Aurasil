// Single source of truth for brand name & contact details.
export const BRAND_NAME = "Felicity by Fatima";
export const BRAND_TAGLINE = "Premium imported handbags & watches";

export const CONTACT_EMAIL = "Felicitybyfatima@gmail.com";

export const PHONES = [
  { display: "0317 4383733", tel: "+923174383733" },
  { display: "0323 6613837", tel: "+923236613837" },
] as const;
export const PHONE_DISPLAY = PHONES[0].display;
export const PHONE_TEL = PHONES[0].tel;
export const WHATSAPP_LINK = "https://wa.me/923174383733";

// Flat delivery charge added to every order (PKR).
export const DELIVERY_CHARGE = 300;

export const SOCIAL_LINKS = {
  instagram: "https://www.instagram.com/felicityby_fatima",
  facebook: "https://www.facebook.com/share/1Dy1kdxpkG/",
  tiktok: "https://www.tiktok.com/@felicity_by_fatim",
} as const;
