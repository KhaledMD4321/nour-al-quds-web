"use client";

import { createContext, useContext, type ReactNode } from "react";
import { site as defaults } from "@/lib/site";

export interface SiteContactInfo {
  name: string;
  fullName: string;
  phone: string;
  phoneDisplay: string;
  whatsapp: string;
  waDefaultMessage: string;
  location: string;
}

const DEFAULT_CONTACT: SiteContactInfo = {
  name: defaults.name,
  fullName: defaults.fullName,
  phone: defaults.phone,
  phoneDisplay: defaults.phoneDisplay,
  whatsapp: defaults.whatsapp,
  waDefaultMessage: defaults.waDefaultMessage,
  location: defaults.location,
};

const SiteContactContext = createContext<SiteContactInfo>(DEFAULT_CONTACT);

export function SiteContactProvider({
  value,
  children,
}: {
  value: SiteContactInfo;
  children: ReactNode;
}) {
  return (
    <SiteContactContext.Provider value={value}>
      {children}
    </SiteContactContext.Provider>
  );
}

export function useSiteContact(): SiteContactInfo {
  return useContext(SiteContactContext);
}
