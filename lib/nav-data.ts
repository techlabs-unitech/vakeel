export type NavSubItem = {
  label: string;
  slug: string;
  description?: string;
};

export type NavCategory = {
  label: string;
  icon: string;
  items: NavSubItem[];
};

export type NavItem = {
  label: string;
  categories: NavCategory[];
};

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Business Registration",
    categories: [
      {
        label: "Company Registration",
        icon: "🏢",
        items: [
          { label: "Private Limited Company", slug: "private-limited-company", description: "Most popular structure for startups & SMEs" },
          { label: "Limited Liability Partnership", slug: "limited-liability-partnership", description: "Flexible structure for professionals" },
          { label: "One Person Company", slug: "one-person-company", description: "Solo founder with limited liability" },
          { label: "Sole Proprietorship", slug: "sole-proprietorship", description: "Simple setup for individual traders" },
          { label: "Nidhi Company", slug: "nidhi-company", description: "Non-banking financial company" },
          { label: "Producer Company", slug: "producer-company", description: "For farmers and agri cooperatives" },
          { label: "Partnership Firm", slug: "partnership-firm", description: "Traditional multi-owner business" },
          { label: "Startup India Registration", slug: "startup-india-registration", description: "DPIIT recognition and tax benefits" },
        ],
      },
      {
        label: "International Business",
        icon: "🌐",
        items: [
          { label: "Foreign Company Registration", slug: "foreign-company-registration", description: "Set up a subsidiary in India" },
          { label: "Branch Office Setup", slug: "branch-office-setup", description: "Operate as a branch of a foreign entity" },
          { label: "Liaison Office Setup", slug: "liaison-office-setup", description: "Represent a foreign company in India" },
        ],
      },
      {
        label: "Licenses & Tools",
        icon: "📋",
        items: [
          { label: "Company Name Search", slug: "company-name-search", description: "Check availability before registering" },
          { label: "Licenses & Registrations", slug: "licenses-registrations", description: "FSSAI, trade license, and more" },
          { label: "Web Development", slug: "web-development", description: "Launch your business website" },
        ],
      },
    ],
  },
  {
    label: "Tax & Compliance",
    categories: [
      {
        label: "GST Services",
        icon: "🧾",
        items: [
          { label: "GST Registration", slug: "gst-registration", description: "Mandatory for turnover above ₹40L" },
          { label: "GST Return Filing", slug: "gst-return-filing", description: "GSTR-1, GSTR-3B, annual returns" },
          { label: "GST Annual Return", slug: "gst-annual-return", description: "GSTR-9 filing for businesses" },
          { label: "GST Cancellation", slug: "gst-cancellation", description: "Surrender or cancel your GSTIN" },
        ],
      },
      {
        label: "Income Tax",
        icon: "💰",
        items: [
          { label: "Income Tax Return (ITR)", slug: "income-tax-return", description: "File ITR-1 to ITR-7 online" },
          { label: "TDS Return Filing", slug: "tds-return-filing", description: "Quarterly TDS compliance" },
          { label: "Tax Notice Response", slug: "tax-notice-response", description: "Expert help for IT department notices" },
          { label: "Tax Planning", slug: "tax-planning", description: "Minimise tax liability legally" },
        ],
      },
      {
        label: "Accounting & Payroll",
        icon: "📊",
        items: [
          { label: "Accounting Services", slug: "accounting-services", description: "Bookkeeping and financial statements" },
          { label: "Payroll Services", slug: "payroll-services", description: "Monthly payroll processing" },
          { label: "CFO Services", slug: "cfo-services", description: "Virtual CFO for growing companies" },
        ],
      },
    ],
  },
  {
    label: "Trademark & IP",
    categories: [
      {
        label: "Trademark",
        icon: "™️",
        items: [
          { label: "Trademark Registration", slug: "trademark-registration", description: "Protect your brand name and logo" },
          { label: "Trademark Objection", slug: "trademark-objection", description: "Respond to examination reports" },
          { label: "Trademark Opposition", slug: "trademark-opposition", description: "Oppose conflicting trademarks" },
          { label: "Trademark Renewal", slug: "trademark-renewal", description: "Renew every 10 years" },
          { label: "Trademark Assignment", slug: "trademark-assignment", description: "Transfer trademark ownership" },
        ],
      },
      {
        label: "Copyright & Patent",
        icon: "©️",
        items: [
          { label: "Copyright Registration", slug: "copyright-registration", description: "Protect original creative works" },
          { label: "Patent Registration", slug: "patent-registration", description: "Safeguard your invention" },
          { label: "Provisional Patent", slug: "provisional-patent", description: "File first, complete later" },
          { label: "Design Registration", slug: "design-registration", description: "Protect product appearance" },
        ],
      },
    ],
  },
  {
    label: "Lawyer Services",
    categories: [
      {
        label: "Consultation",
        icon: "⚖️",
        items: [
          { label: "Lawyer Consultation", slug: "lawyer-consultation", description: "Speak with a verified lawyer today" },
          { label: "Legal Notice", slug: "legal-notice", description: "Draft and send a legal notice" },
          { label: "Legal Opinion", slug: "legal-opinion", description: "Written legal advice from an expert" },
        ],
      },
      {
        label: "Family & Personal",
        icon: "👨‍👩‍👧",
        items: [
          { label: "Court Marriage", slug: "court-marriage", description: "Legally register your marriage" },
          { label: "Divorce", slug: "divorce", description: "Mutual or contested divorce" },
          { label: "Property Dispute", slug: "property-dispute", description: "Resolve ownership conflicts" },
          { label: "Consumer Complaint", slug: "consumer-complaint", description: "File against defective goods/services" },
          { label: "Cheque Bounce", slug: "cheque-bounce", description: "Sec 138 NI Act cases" },
        ],
      },
      {
        label: "Criminal & Civil",
        icon: "🏛️",
        items: [
          { label: "Criminal Defense", slug: "criminal-defense", description: "Expert representation in criminal cases" },
          { label: "Bail Application", slug: "bail-application", description: "Anticipatory and regular bail" },
          { label: "Civil Litigation", slug: "civil-litigation", description: "Dispute resolution and recovery" },
          { label: "Arbitration", slug: "arbitration", description: "Out-of-court settlement" },
        ],
      },
    ],
  },
  {
    label: "Documentation",
    categories: [
      {
        label: "Business Agreements",
        icon: "📄",
        items: [
          { label: "Non-Disclosure Agreement", slug: "non-disclosure-agreement", description: "Protect confidential business info" },
          { label: "Partnership Deed", slug: "partnership-deed", description: "Formalise your partnership terms" },
          { label: "MOU / MOA", slug: "mou-moa", description: "Memorandum of Understanding" },
          { label: "Employment Agreement", slug: "employment-agreement", description: "Hire with the right contracts" },
          { label: "Freelancer Agreement", slug: "freelancer-agreement", description: "Protect both parties in gig work" },
          { label: "SLA Agreement", slug: "sla-agreement", description: "Define service-level expectations" },
        ],
      },
      {
        label: "Personal & Property",
        icon: "🏠",
        items: [
          { label: "Rent Agreement", slug: "rent-agreement", description: "Draft a legally valid rental contract" },
          { label: "Sale Deed", slug: "sale-deed", description: "Transfer property ownership legally" },
          { label: "Gift Deed", slug: "gift-deed", description: "Document property gifted to family" },
          { label: "Will Drafting", slug: "will-drafting", description: "Ensure your estate plan is clear" },
        ],
      },
    ],
  },
  {
    label: "Others",
    categories: [
      {
        label: "Registrations",
        icon: "📝",
        items: [
          { label: "MSME Registration", slug: "msme-registration", description: "Udyam registration for small businesses" },
          { label: "FSSAI Registration", slug: "fssai-registration", description: "Food business operator license" },
          { label: "ISO Certification", slug: "iso-certification", description: "Internationally recognised quality mark" },
          { label: "PF Registration", slug: "pf-registration", description: "Provident fund for your employees" },
          { label: "ESI Registration", slug: "esi-registration", description: "Employee health insurance compliance" },
          { label: "Shop & Establishment", slug: "shop-establishment", description: "Mandatory for most businesses" },
        ],
      },
      {
        label: "Business Tools",
        icon: "🛠️",
        items: [
          { label: "Virtual Office", slug: "virtual-office", description: "Premium business address without rent" },
          { label: "Digital Signature", slug: "digital-signature", description: "Class 2 and Class 3 DSC" },
          { label: "ROC Compliance", slug: "roc-compliance", description: "Annual filings for companies" },
          { label: "Legal Audit", slug: "legal-audit", description: "Comprehensive compliance review" },
        ],
      },
    ],
  },
];

// Flat map for dynamic page lookup
export const ALL_SERVICES = NAV_ITEMS.flatMap((nav) =>
  nav.categories.flatMap((cat) =>
    cat.items.map((item) => ({
      ...item,
      category: cat.label,
      parentNav: nav.label,
    }))
  )
);
