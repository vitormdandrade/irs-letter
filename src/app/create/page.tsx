"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  getLetter,
  LETTER_LIST,
  LETTER_WIZARD_STEPS,
  type LetterType,
} from "@/lib/letters";
import { StepProgressBar } from "@/components/StepProgressBar";

const REVIEW_LABELS: Record<string, string> = {
  taxpayerName: "Full Name",
  taxpayerSSN: "SSN/ITIN (last 4)",
  taxpayerAddress: "Street Address",
  taxpayerCity: "City",
  taxpayerState: "State",
  taxpayerZip: "ZIP Code",
  taxpayerPhone: "Phone",
  taxpayerEmail: "Email",
  noticeNumber: "IRS Notice Number",
  noticeDate: "Notice Date",
  taxYear: "Tax Year",
  amountInQuestion: "Amount in Question",
  explanation: "Explanation",
};

function CreateInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const typeParam = searchParams.get("type");

  const [letterType, setLetterType] = useState<LetterType | null>(
    (typeParam as LetterType) || null,
  );
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [agreedToDisclaimer, setAgreedToDisclaimer] = useState(false);

  const letter = letterType ? getLetter(letterType) ?? null : null;
  const wizardSteps = letterType ? LETTER_WIZARD_STEPS[letterType] : [];
  const progressLabels = letterType
    ? [...wizardSteps.map((s) => s.title), "Review & Pay"]
    : ["Select Type", "Your Info", "IRS Details", "Explanation", "Review & Pay"];

  const isReviewStep = letterType ? step === wizardSteps.length : false;
  const allFields = wizardSteps.flatMap((s) => s.fields);

  if (letterType && !letter) {
    return (
      <main className="mx-auto w-full max-w-[560px] px-5 py-16 text-center">
        <p className="text-red-600">Invalid letter type selected.</p>
        <Link href="/create" className="mt-4 inline-block text-blue-600 underline">
          Start over
        </Link>
      </main>
    );
  }

  function selectType(type: LetterType) {
    setLetterType(type);
    setStep(0);
    setValues({});
    setErrors({});
    setCheckoutError(null);
    setAgreedToDisclaimer(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function update(name: string, value: string) {
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function validateStep(stepIndex: number): boolean {
    const fields = wizardSteps[stepIndex]?.fields ?? [];
    const newErrors: Record<string, string> = {};
    for (const field of fields) {
      if (!values[field.name]?.trim()) {
        newErrors[field.name] = "This field is required.";
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleNext() {
    if (validateStep(step)) {
      setStep((s) => s + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleBack() {
    setStep((s) => s - 1);
    setCheckoutError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleCheckout() {
    if (!letter) return;
    setCheckoutError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: letter.id, ...values }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Something went wrong. Please try again.");
      }
      router.push(data.url);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";
      setCheckoutError(message);
      setLoading(false);
    }
  }

  // STEP 0: Letter type selection (if not chosen yet)
  if (!letterType) {
    return (
      <main className="mx-auto w-full max-w-[560px] px-5 py-12 sm:py-16">
        <div className="mb-2">
          <Link href="/" className="text-sm text-slate-500 hover:text-slate-700">
            ← Back to home
          </Link>
        </div>

        <header className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Choose your letter type
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Select the type of IRS correspondence you need.
          </p>
        </header>

        <div className="flex flex-col gap-4">
          {LETTER_LIST.map((lt) => (
            <button
              key={lt.id}
              onClick={() => selectType(lt.id)}
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-blue-300 hover:shadow-md"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-2xl">
                {lt.icon}
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-bold text-slate-900">{lt.name}</h2>
                <p className="mt-0.5 text-sm text-slate-600">
                  {lt.description}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white">
                ${(lt.priceCents / 100).toFixed(0)}
              </span>
            </button>
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[560px] px-5 py-12 sm:py-16">
      <div className="mb-2">
        <button
          onClick={() => {
            if (step === 0) {
              setLetterType(null);
            } else {
              handleBack();
            }
          }}
          className="text-sm text-slate-500 hover:text-slate-700"
        >
          ← {step === 0 ? "Choose different letter type" : "Back"}
        </button>
      </div>

      <header className="mb-8">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{letter!.icon}</span>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {letter!.name}
          </h1>
          <span className="ml-auto rounded-full bg-blue-50 px-2.5 py-0.5 text-sm font-semibold text-blue-700">
            ${(letter!.priceCents / 100).toFixed(0)}
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-500">{letter!.description}</p>
      </header>

      <StepProgressBar steps={progressLabels} current={step} />

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/50 ring-1 ring-slate-900/5 sm:p-8">
        {/* Disclaimer banner — visible on every step */}
        <div className="mb-6 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <span className="mt-0.5 text-base" aria-hidden>
            ⚠️
          </span>
          <p>
            IRS Letter generates document{" "}
            <strong>templates</strong> — it is{" "}
            <strong>not a law firm or tax advisory service</strong> and does not
            provide legal or tax advice. For complex tax matters, consult a
            qualified tax professional.
          </p>
        </div>

        {!isReviewStep ? (
          <>
            <h2 className="mb-5 text-base font-semibold text-slate-800">
              {wizardSteps[step].title}
            </h2>
            <div className="flex flex-col gap-5">
              {wizardSteps[step].fields.map((field) =>
                field.type === "textarea" ? (
                  <div key={field.name} className="flex flex-col gap-1.5">
                    <label
                      htmlFor={field.name}
                      className="text-sm font-medium text-slate-700"
                    >
                      {field.label}
                    </label>
                    <textarea
                      id={field.name}
                      name={field.name}
                      rows={5}
                      value={values[field.name] || ""}
                      placeholder={field.placeholder}
                      onChange={(e) => update(field.name, e.target.value)}
                      maxLength={2000}
                      className="w-full resize-none rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/30"
                    />
                    {errors[field.name] && (
                      <p className="text-xs text-red-600">
                        {errors[field.name]}
                      </p>
                    )}
                  </div>
                ) : (
                  <div key={field.name} className="flex flex-col gap-1.5">
                    <label
                      htmlFor={field.name}
                      className="text-sm font-medium text-slate-700"
                    >
                      {field.label}
                    </label>
                    <input
                      id={field.name}
                      name={field.name}
                      type={field.type ?? "text"}
                      value={values[field.name] || ""}
                      placeholder={field.placeholder}
                      onChange={(e) => update(field.name, e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/30"
                    />
                    {errors[field.name] && (
                      <p className="text-xs text-red-600">
                        {errors[field.name]}
                      </p>
                    )}
                  </div>
                ),
              )}
            </div>
            <div className="mt-7 flex gap-3">
              {step > 0 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Back
                </button>
              )}
              <button
                type="button"
                onClick={handleNext}
                className="flex-1 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                Continue →
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="mb-5 text-base font-semibold text-slate-800">
              Review your details
            </h2>
            <dl className="divide-y divide-slate-100">
              {allFields.map((field) =>
                values[field.name] ? (
                  <div key={field.name} className="py-3">
                    <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      {REVIEW_LABELS[field.name] ?? field.label}
                    </dt>
                    <dd className="mt-0.5 break-words text-sm text-slate-900">
                      {values[field.name]}
                    </dd>
                  </div>
                ) : null,
              )}
            </dl>

            {checkoutError && (
              <p className="mt-5 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                {checkoutError}
              </p>
            )}

            {/* Required legal disclaimer checkbox */}
            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-700 transition hover:bg-slate-100">
              <input
                type="checkbox"
                checked={agreedToDisclaimer}
                onChange={(e) => setAgreedToDisclaimer(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>
                I understand that IRS Letter generates document{" "}
                <strong>templates</strong> and is{" "}
                <strong>not a law firm or tax advisory service</strong>. I am
                not receiving legal or tax advice, and no professional–client
                relationship is created.
              </span>
            </label>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={handleBack}
                className="rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleCheckout}
                disabled={loading || !agreedToDisclaimer}
                className="flex-1 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading
                  ? "Redirecting to checkout…"
                  : `Pay $${(letter!.priceCents / 100).toFixed(0)} & Download PDF`}
              </button>
            </div>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
              <span aria-hidden>🔒</span>
              Secure payment via Stripe. PDF generated instantly after checkout.
            </p>
          </>
        )}
      </div>

      <p className="mt-6 text-center text-xs text-slate-400">
        📍 IRS Letter generates document templates based on standard IRS
        correspondence formats. We are not a law firm or tax advisory service.
      </p>
    </main>
  );
}

export default function CreatePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-[560px] px-5 py-16 text-center text-slate-500">
          Loading…
        </main>
      }
    >
      <CreateInner />
    </Suspense>
  );
}
