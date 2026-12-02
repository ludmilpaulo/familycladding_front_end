/** Shared branding + banking details for invoices. */
export const INVOICE_BRAND = {
  companyName: "Family Cladding",
  tagline: "For all kind of claddings",
  addressLine1: "49 Windsor Close, Maitland",
  addressLine2: "Cape Town, South Africa",
  email: "info@familycladding.co.za",
  phone: "+27 73 426 0258",
  /** Local public asset — always available for preview/print. */
  logoSrc: "/brand/logo.png",
  payment: {
    bank: "Nedbank",
    accountName: "Family Cladding",
    accountNumber: "1185169733",
  },
} as const;
