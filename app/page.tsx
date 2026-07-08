import Link from "next/link";

const PRACTICE_AREAS = ["Criminal","Family","Property","Corporate","Labour","Tax","IP","Consumer","Immigration"];

export default function HomePage() {
  return (
    <main>
      {/* Hero */}
      <section className="max-w-2xl mx-auto px-6 py-16 text-center">
        <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-xs font-medium px-3 py-1 rounded-full border border-emerald-200 mb-5">
          ✓ Every lawyer Bar Council–verified
        </span>
        <h1 className="text-4xl font-semibold tracking-tight leading-tight mb-4">
          Find a verified lawyer<br />for your case
        </h1>
        <p className="text-stone-500 text-lg mb-8 leading-relaxed">
          Book consultations with real, vetted lawyers — online or in person.<br />
          No cold calls, no guesswork.
        </p>
        <div className="flex justify-center gap-3 flex-wrap">
          <Link
            href="/lawyers"
            className="inline-flex items-center gap-2 bg-stone-900 text-white px-5 py-2.5 rounded-lg font-medium text-sm"
          >
            🔍 Find a lawyer
          </Link>
          <Link
            href="/auth/signup"
            className="inline-flex items-center gap-2 border border-stone-300 text-stone-800 px-5 py-2.5 rounded-lg font-medium text-sm"
          >
            Join as a lawyer
          </Link>
        </div>
      </section>

      {/* Practice area pills */}
      <section className="px-6 pb-12 max-w-2xl mx-auto">
        <p className="text-xs text-stone-400 text-center uppercase tracking-widest mb-4">Practice areas</p>
        <div className="flex flex-wrap gap-2 justify-center">
          {PRACTICE_AREAS.map((area) => (
            <Link
              key={area}
              href={`/lawyers?area=${encodeURIComponent(area)}`}
              className="text-sm px-4 py-1.5 rounded-full border border-stone-200 text-stone-600 hover:border-stone-400 hover:text-stone-900 transition"
            >
              {area}
            </Link>
          ))}
        </div>
      </section>

      {/* Sample lawyer cards */}
      <section className="px-6 pb-16 max-w-4xl mx-auto">
        <h2 className="text-base font-medium text-center mb-5 text-stone-700">Featured verified lawyers</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { initials:"RS", name:"Ravi Sharma", city:"Mumbai", areas:["Criminal","Family"], rating:4.8, exp:12, fee:"₹1,500", color:"bg-blue-100 text-blue-700" },
            { initials:"PK", name:"Priya Kulkarni", city:"Bangalore", areas:["Corporate","IP"], rating:4.9, exp:8, fee:"₹2,000", color:"bg-purple-100 text-purple-700" },
            { initials:"AM", name:"Arjun Mehta", city:"Delhi", areas:["Tax","Property"], rating:4.7, exp:15, fee:"₹1,800", color:"bg-amber-100 text-amber-700" },
          ].map((l) => (
            <div key={l.name} className="border rounded-xl p-4 bg-white hover:border-stone-400 transition cursor-pointer">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ${l.color}`}>
                  {l.initials}
                </div>
                <div>
                  <p className="font-medium text-sm">{l.name}</p>
                  <p className="text-xs text-stone-500">{l.city}</p>
                </div>
              </div>
              <span className="inline-block text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full mb-2 border border-emerald-200">
                ✓ Verified
              </span>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {l.areas.map((a) => (
                  <span key={a} className="text-xs bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full">{a}</span>
                ))}
              </div>
              <p className="text-xs text-stone-500">★ {l.rating} · {l.exp} yrs · {l.fee}/consult</p>
            </div>
          ))}
        </div>
        <div className="text-center mt-6">
          <Link href="/lawyers" className="text-sm underline text-stone-600">
            View all verified lawyers →
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-stone-50 border-y border-stone-100 px-6 py-14">
        <h2 className="text-base font-medium text-center mb-10 text-stone-700">How it works</h2>
        <div className="grid sm:grid-cols-4 gap-8 max-w-3xl mx-auto text-center">
          {[
            { icon:"🔍", title:"Search", desc:"Filter by practice area, city, and fee" },
            { icon:"🛡️", title:"Verify", desc:"Every profile is Bar Council checked" },
            { icon:"📅", title:"Book", desc:"Pick a time and pay securely online" },
            { icon:"💬", title:"Consult", desc:"Video, phone, or in-person meeting" },
          ].map((step) => (
            <div key={step.title}>
              <div className="w-12 h-12 rounded-full bg-white border border-stone-200 flex items-center justify-center text-xl mx-auto mb-3">
                {step.icon}
              </div>
              <p className="font-medium text-sm mb-1">{step.title}</p>
              <p className="text-xs text-stone-500 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Lawyer CTA */}
      <section className="px-6 py-14 text-center max-w-xl mx-auto">
        <h2 className="text-xl font-medium mb-2">Are you a lawyer?</h2>
        <p className="text-stone-500 text-sm mb-6">
          Get verified and start receiving client bookings in 1–2 business days.
          Your Bar Council enrollment is all we need to get started.
        </p>
        <Link
          href="/auth/signup"
          className="inline-flex items-center gap-2 bg-stone-900 text-white px-6 py-2.5 rounded-lg font-medium text-sm"
        >
          Apply for verification →
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-stone-100 px-6 py-6 text-center text-xs text-stone-400">
        © {new Date().getFullYear()} Vakeel360. All lawyers are independently verified against Bar Council records.
      </footer>
    </main>
  );
}
