import Link from "next/link";
import { notFound } from "next/navigation";
import { ALL_SERVICES, NAV_ITEMS } from "@/lib/nav-data";

// Pre-generate all service pages at build time
export async function generateStaticParams() {
  return ALL_SERVICES.map((s) => ({ slug: s.slug }));
}

// Sample dummy content keyed by parent category for variety
const CATEGORY_CONTENT: Record<string, { steps: string[]; benefits: string[]; faq: { q: string; a: string }[] }> = {
  "Company Registration": {
    steps: ["Fill out the online form with business details", "Our experts verify your documents", "We file with the Registrar of Companies", "Certificate of Incorporation issued digitally"],
    benefits: ["Limited liability protection", "Separate legal entity status", "Easier access to funding", "Perpetual succession"],
    faq: [
      { q: "How long does registration take?", a: "Typically 7–10 working days after document submission." },
      { q: "What documents are required?", a: "PAN, Aadhaar, address proof, and passport-size photos of all directors." },
    ],
  },
  "International Business": {
    steps: ["Consult with our international business expert", "Choose the right structure for your Indian operations", "File with RBI / MCA as required", "Obtain post-registration compliances"],
    benefits: ["Tap into India's growing market", "Repatriate profits easily", "Government incentives for FDI", "Full ownership in most sectors"],
    faq: [
      { q: "Can a foreign national be a director?", a: "Yes, at least one Indian-resident director is required for a Private Limited Company." },
      { q: "Is RBI approval needed?", a: "Automatic route applies to most sectors; a few sensitive sectors require prior approval." },
    ],
  },
  "GST Services": {
    steps: ["Submit your PAN and business details", "We prepare and verify your application", "File on the GST portal", "GSTIN issued within 3–5 working days"],
    benefits: ["Input tax credit eligibility", "Legally compliant business operations", "Avoid penalties and notices", "Seamless interstate commerce"],
    faq: [
      { q: "Who must register for GST?", a: "Any business with annual turnover above ₹40 lakh (₹20 lakh for services) must register." },
      { q: "Can I file returns myself?", a: "Yes, but professional filing reduces errors and missed deadlines." },
    ],
  },
  "Income Tax": {
    steps: ["Share your income details securely", "Our CA reviews and optimises your return", "We file on the Income Tax portal", "Acknowledgement and refund tracking"],
    benefits: ["Maximise legitimate deductions", "Avoid interest and penalties", "Expert handling of complex income types", "Timely refund processing"],
    faq: [
      { q: "What is the last date to file ITR?", a: "July 31 for individuals (without audit). Extended deadlines apply when notified." },
      { q: "Can I revise a filed return?", a: "Yes, a revised return can be filed before the end of the assessment year." },
    ],
  },
  "Trademark": {
    steps: ["Search for conflicting trademarks", "File application on IP India portal", "Publication in Trademark Journal", "Examination and registration certificate"],
    benefits: ["Exclusive brand rights across India", "Legal protection against imitation", "Asset that grows in value", "Basis for international filings"],
    faq: [
      { q: "How long does a trademark last?", a: "10 years from the date of registration, renewable indefinitely." },
      { q: "Can a logo be trademarked?", a: "Yes, logos, names, slogans, and even sounds can be registered." },
    ],
  },
  "Copyright & Patent": {
    steps: ["Document your invention or creative work", "Our IP attorneys draft the application", "File with the Patent / Copyright Office", "Examination and grant of rights"],
    benefits: ["Statutory monopoly on your invention", "Licensing revenue potential", "Deter copycats legally", "Competitive market advantage"],
    faq: [
      { q: "How long does a patent last?", a: "20 years from the filing date, subject to annual renewal fees." },
      { q: "What cannot be patented?", a: "Abstract ideas, laws of nature, mathematical methods, and purely mental processes." },
    ],
  },
  "Consultation": {
    steps: ["Choose your area of legal need", "Match with a verified, Bar Council–listed lawyer", "Book a convenient time slot", "Consult via video, call, or in-person"],
    benefits: ["Verified, experienced lawyers only", "Transparent fee upfront", "Confidential and privileged communication", "Follow-up support included"],
    faq: [
      { q: "Are the lawyers actually verified?", a: "Yes — every lawyer is checked against Bar Council enrollment records before listing." },
      { q: "What if I'm not satisfied?", a: "We offer a satisfaction guarantee — escalate within 24 hours for a free re-consultation." },
    ],
  },
  "Family & Personal": {
    steps: ["Briefly describe your situation online", "Get matched with a family law specialist", "Attend an initial consultation", "Proceed with representation or documentation"],
    benefits: ["Compassionate, experienced lawyers", "Clear timelines and cost estimates", "Out-of-court settlement preferred", "Complete confidentiality"],
    faq: [
      { q: "How long does a mutual divorce take?", a: "A minimum of 6 months under Section 13B CPC; our lawyers work to meet the earliest possible date." },
      { q: "Is a court marriage legally binding?", a: "Yes — a Special Marriage Act registration is valid across India and internationally." },
    ],
  },
  "Criminal & Civil": {
    steps: ["Share your case details confidentially", "Get matched with the right specialist", "Review strategy with your lawyer", "Proceed with filing or representation"],
    benefits: ["Experienced trial lawyers", "Bail applications handled urgently", "Strong track record in district and high courts", "Regular case update notifications"],
    faq: [
      { q: "How quickly can bail be applied for?", a: "An anticipatory bail application can be filed the same day in most jurisdictions." },
      { q: "What is the difference between FIR and complaint?", a: "An FIR is filed for cognizable offences; a complaint is filed before a magistrate for non-cognizable ones." },
    ],
  },
  "Business Agreements": {
    steps: ["Select the document type you need", "Fill in our guided questionnaire", "Our lawyers draft and review", "Receive a ready-to-sign document in 48 hours"],
    benefits: ["Legally vetted, court-admissible documents", "Customised to your specific deal terms", "Plain-language explanations included", "E-stamping and notarisation support"],
    faq: [
      { q: "Is an e-signed NDA valid in India?", a: "Yes — electronic signatures are valid under the IT Act 2000 for most commercial agreements." },
      { q: "Can I customise the templates?", a: "Absolutely — our lawyers tailor every agreement to your specific requirements." },
    ],
  },
  "Personal & Property": {
    steps: ["Describe the property and parties involved", "Our property lawyer drafts the document", "Review, revise, and approve", "E-stamp and register as required"],
    benefits: ["Prevents future title disputes", "Stamp duty guidance included", "Sub-registrar appointment assistance", "Secure digital storage"],
    faq: [
      { q: "Does a rent agreement need to be registered?", a: "Agreements for 12 months or more must be registered; 11-month agreements don't legally require it but are still advisable." },
      { q: "What is the stamp duty for a sale deed?", a: "It varies by state — typically 5–7% of the property value. We help you calculate it accurately." },
    ],
  },
  "Registrations": {
    steps: ["Provide your business and personal details", "Our team prepares the application", "File with the relevant authority", "Certificate delivered to your registered email"],
    benefits: ["Avoid fines for non-compliance", "Government scheme eligibility", "Enhanced business credibility", "Faster bank account opening"],
    faq: [
      { q: "How long does MSME registration take?", a: "Udyam registration is instant — you receive the certificate the same day." },
      { q: "Is FSSAI mandatory for home-based food businesses?", a: "Yes — even home kitchens need at least a Basic FSSAI Registration." },
    ],
  },
  "Business Tools": {
    steps: ["Select your plan or service", "Provide KYC documents", "Our team sets everything up", "Start using your service within 24–48 hours"],
    benefits: ["Professional business address", "Cost savings vs physical office", "Compliance calendar reminders", "Dedicated relationship manager"],
    faq: [
      { q: "Is a virtual office address valid for GST registration?", a: "Yes — a virtual office address is accepted for GST and company registration in all states." },
      { q: "How is ROC compliance different from GST compliance?", a: "ROC compliance covers annual filings with the Ministry of Corporate Affairs; GST compliance is tax-related. Both are mandatory for companies." },
    ],
  },
  "Licenses & Tools": {
    steps: ["Identify the right license for your business", "Compile required documents", "Our team submits the application", "Follow up until approval"],
    benefits: ["Avoid business disruption from non-compliance", "Expert guidance on the right license category", "End-to-end application management", "Post-approval renewal reminders"],
    faq: [
      { q: "What licenses does a restaurant need?", a: "FSSAI, shop and establishment, fire NOC, liquor license (if applicable), and local municipal trade license." },
      { q: "How long do most licenses take?", a: "Typically 15–45 working days depending on the authority and state." },
    ],
  },
};

// Fallback content
const DEFAULT_CONTENT = {
  steps: ["Submit your details online", "Our team reviews your requirements", "We prepare and file the necessary documents", "You receive confirmation and certificate"],
  benefits: ["Expert-handled process", "Transparent pricing with no hidden fees", "Regular status updates", "Post-service compliance support"],
  faq: [
    { q: "How long does this process take?", a: "Most services are completed within 7–15 working days." },
    { q: "Do I need to visit your office?", a: "No — everything is done 100% online." },
  ],
};

export default function ServicePage({ params }: { params: { slug: string } }) {
  const service = ALL_SERVICES.find((s) => s.slug === params.slug);
  if (!service) notFound();

  const content = CATEGORY_CONTENT[service.category] ?? DEFAULT_CONTENT;

  // Related services in the same category
  const related = ALL_SERVICES.filter(
    (s) => s.category === service.category && s.slug !== service.slug
  ).slice(0, 4);

  return (
    <main>
      {/* Hero */}
      <section className="bg-gradient-to-br from-stone-900 to-stone-800 text-white px-6 py-16">
        <div className="max-w-3xl mx-auto">
          <p className="text-amber-400 text-xs font-semibold uppercase tracking-widest mb-3">
            {service.parentNav} → {service.category}
          </p>
          <h1 className="text-3xl font-semibold mb-3">{service.label}</h1>
          <p className="text-stone-300 text-base mb-8 leading-relaxed">
            {service.description ?? "Expert legal assistance tailored for your needs."}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/auth/signup"
              className="bg-amber-400 hover:bg-amber-500 text-stone-900 font-semibold px-6 py-2.5 rounded-lg text-sm transition"
            >
              Get started →
            </Link>
            <Link
              href="/services/lawyer-consultation"
              className="border border-stone-600 text-white hover:border-stone-400 px-6 py-2.5 rounded-lg text-sm transition"
            >
              Talk to an expert
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-6 py-12 space-y-12">
        {/* How it works */}
        <section>
          <h2 className="text-xl font-semibold mb-6">How it works</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {content.steps.map((step, i) => (
              <div key={i} className="flex items-start gap-3 border rounded-xl p-4">
                <div className="w-7 h-7 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </div>
                <p className="text-sm text-stone-700 leading-relaxed">{step}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Benefits */}
        <section>
          <h2 className="text-xl font-semibold mb-6">Why choose Vakeel360</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {content.benefits.map((b, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-stone-700">
                <span className="text-emerald-500 font-bold">✓</span> {b}
              </div>
            ))}
          </div>
        </section>

        {/* Pricing placeholder */}
        <section className="bg-stone-50 border border-stone-200 rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-2">Pricing</h2>
          <p className="text-stone-500 text-sm mb-4">Transparent, all-inclusive pricing. No hidden charges.</p>
          <div className="grid sm:grid-cols-3 gap-4">
            {["Basic", "Standard", "Premium"].map((plan, i) => (
              <div key={plan} className={`border rounded-xl p-4 text-center ${i === 1 ? "border-amber-400 bg-amber-50" : "bg-white"}`}>
                {i === 1 && <p className="text-xs text-amber-600 font-semibold mb-1">Most popular</p>}
                <p className="font-semibold text-sm mb-1">{plan}</p>
                <p className="text-2xl font-bold mb-1">
                  ₹{[999, 1999, 3999][i].toLocaleString("en-IN")}
                </p>
                <p className="text-xs text-stone-400">all-inclusive</p>
                <Link
                  href="/auth/signup"
                  className={`mt-3 block rounded-lg py-2 text-xs font-medium ${
                    i === 1 ? "bg-amber-400 text-stone-900" : "border border-stone-300 text-stone-700"
                  }`}
                >
                  Choose {plan}
                </Link>
              </div>
            ))}
          </div>
          <p className="text-xs text-stone-400 text-center mt-4">
            * Pricing is indicative. Final quote provided after document review.
          </p>
        </section>

        {/* FAQ */}
        <section>
          <h2 className="text-xl font-semibold mb-6">Frequently asked questions</h2>
          <div className="divide-y border rounded-xl overflow-hidden">
            {content.faq.map((item, i) => (
              <div key={i} className="px-5 py-4">
                <p className="text-sm font-medium text-stone-800 mb-1">{item.q}</p>
                <p className="text-sm text-stone-500 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Related services */}
        {related.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold mb-4">Related services</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {related.map((s) => (
                <Link
                  key={s.slug}
                  href={`/services/${s.slug}`}
                  className="border rounded-xl p-4 hover:border-amber-400 hover:bg-amber-50 transition"
                >
                  <p className="text-sm font-medium text-stone-800">{s.label}</p>
                  <p className="text-xs text-stone-400 mt-0.5">{s.description}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
