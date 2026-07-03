import Link from "next/link";
import type { Metadata } from "next";
import { LETTER_LIST } from "@/lib/letters";

export const metadata: Metadata = {
  title: "IRS Letter — Professional IRS Correspondence in 60 Seconds | $39",
  description:
    "Generate a professional IRS correspondence letter in 60 seconds. Respond to IRS notices, request penalty abatement, set up payment plans, and more. One-time $39.",
};

const FAQ = [
  {
    q: "What types of IRS letters can I create?",
    a: "You can create five types of IRS correspondence: Response Letters (for CP2000, CP14, CP501 notices), Penalty Abatement Requests, Installment Agreement Requests, Innocent Spouse Relief requests, and Offer in Compromise letters.",
  },
  {
    q: "Do I need a tax professional to send these letters?",
    a: "No. For standard IRS correspondence, IRS Letter provides professionally formatted letters that cover the essential information the IRS needs. However, for complex tax situations or large amounts in dispute, consulting a qualified tax professional is always recommended.",
  },
  {
    q: "How quickly will I get my letter?",
    a: "Your letter is generated as a PDF immediately after payment — typically within 60 seconds. You can download it and mail it right away.",
  },
  {
    q: "Is this legal advice?",
    a: "No. IRS Letter generates document templates based on standard IRS correspondence formats. We are not a law firm or tax advisory service and do not provide legal or tax advice. For specific tax guidance, consult a qualified tax professional.",
  },
  {
    q: "How much does it cost?",
    a: "Each letter is a one-time payment of $39. There are no subscriptions, no hidden fees, and no account required.",
  },
];

export default function LandingPage() {
  return (
    <main className="mx-auto w-full max-w-[680px] px-5 py-12 sm:py-16">
      <header className="mb-10 text-center">
        <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-blue-600">
          IRS Correspondence Generator
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Send a Professional IRS Letter in 60 Seconds
        </h1>
        <p className="mt-4 text-lg text-slate-600">
          Respond to IRS notices, request penalty relief, set up payment plans —
          starting at{" "}
          <span className="font-semibold text-slate-900">$39</span>. No lawyer
          needed.
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            href="/create"
            className="btn-glow inline-flex items-center gap-2 rounded-full bg-blue-600 px-8 py-4 text-lg font-semibold text-white shadow-lg transition hover:bg-blue-700"
          >
            Create your letter →
          </Link>
        </div>
        <div className="mt-5 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-600 shadow-sm">
            <span className="text-amber-500" aria-hidden>
              ★★★★★
            </span>
            Trusted by taxpayers across the US
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {LETTER_LIST.map((letter) => (
          <Link
            key={letter.id}
            href={`/create?type=${letter.id}`}
            className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl">
              {letter.icon}
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-blue-700">
              {letter.name}
            </h2>
            <p className="mt-1.5 flex-1 text-sm text-slate-600">
              {letter.description}
            </p>
            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
              <span className="text-lg font-bold text-slate-900">
                ${(letter.priceCents / 100).toFixed(0)}
              </span>
              <span className="rounded-full bg-blue-600 px-3.5 py-1.5 text-sm font-semibold text-white transition group-hover:bg-blue-700">
                Get started →
              </span>
            </div>
          </Link>
        ))}
      </div>

      <section className="mt-14">
        <h2 className="text-center text-xl font-semibold text-slate-900">
          How it works
        </h2>
        <ol className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              icon: "📝",
              step: 1,
              title: "Fill in your details",
              body: "Choose your letter type and fill in your taxpayer info, IRS notice details, and explanation. Takes about 2 minutes.",
            },
            {
              icon: "🔒",
              step: 2,
              title: "Pay securely",
              body: "One-time payment of $39 via Stripe. No subscription, no account required.",
            },
            {
              icon: "📄",
              step: 3,
              title: "Download your letter",
              body: "Get a professionally formatted IRS letter as a PDF instantly. Print, sign, and mail it.",
            },
          ].map((item) => (
            <li
              key={item.title}
              className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-2xl">
                {item.icon}
              </div>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-blue-600">
                Step {item.step}
              </p>
              <h3 className="mt-1 text-base font-semibold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">{item.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14">
        <h2 className="text-center text-xl font-semibold text-slate-900">
          Frequently asked questions
        </h2>
        <dl className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-sm">
          {FAQ.map((item) => (
            <div key={item.q} className="px-6 py-5">
              <dt className="font-semibold text-slate-900">{item.q}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.a}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="mt-10 text-center text-sm text-slate-500">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500">
          📍 IRS Letter generates document templates based on standard IRS
          correspondence formats. We are not a law firm or tax advisory service.
          For complex tax matters, consult a qualified tax professional.
        </span>
      </p>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQ.map((item) => ({
              "@type": "Question",
              name: item.q,
              acceptedAnswer: { "@type": "Answer", text: item.a },
            })),
          }),
        }}
      />
    </main>
  );
}
