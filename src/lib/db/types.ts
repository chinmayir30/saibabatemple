// Shared JSONB column shapes for Drizzle schema & repositories (zero `any`).

export interface ImageAssetJson {
  mediaId?: string;
  url: string;
  thumbUrl: string;
  alt: string;
  width?: number;
  height?: number;
  objectPosition?: "top" | "center";
}

export interface RegularTimingItem {
  id: string;
  name: string;
  time: string;
  note: string;
}

export interface SpecialTimingOverride {
  id: string;
  title: string;
  message: string;
  startsAtIST: string;
  expiresAtIST: string;
  active: boolean;
}

export interface VisitorNotesJson {
  parking?: string;
  dressCode?: string;
  wheelchair?: string;
  footwear?: string;
  prasadam?: string;
}

export interface BankDetailsJson {
  accountName: string;
  bankName: string;
  branch?: string;
  accountNumber: string;
  ifsc: string;
  upiId?: string;
}

export interface SocialLinkItem {
  label: string;
  url: string;
}

export interface ProjectUpdateItem {
  id: string;
  dateIst: string;
  note: string;
}
