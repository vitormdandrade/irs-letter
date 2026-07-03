// IRS Letter types and wizard step definitions

export type LetterType =
  | "irs-response"
  | "penalty-abatement"
  | "installment-agreement"
  | "innocent-spouse"
  | "offer-in-compromise";

export interface LetterConfig {
  id: LetterType;
  name: string;
  description: string;
  icon: string;
  priceCents: number;
  productName: string;
  productDescription: string;
}

export const LETTERS: Record<LetterType, LetterConfig> = {
  "irs-response": {
    id: "irs-response",
    name: "IRS Response Letter",
    description: "Respond to CP2000, CP14, CP501 or other IRS notices",
    icon: "📬",
    priceCents: 3900,
    productName: "IRS Response Letter",
    productDescription:
      "A professionally formatted letter responding to an IRS notice (CP2000, CP14, CP501, etc.).",
  },
  "penalty-abatement": {
    id: "penalty-abatement",
    name: "Penalty Abatement Request",
    description: "Request waiver of IRS penalties for reasonable cause",
    icon: "📝",
    priceCents: 3900,
    productName: "Penalty Abatement Request",
    productDescription:
      "A formal request to the IRS for penalty abatement based on reasonable cause.",
  },
  "installment-agreement": {
    id: "installment-agreement",
    name: "Installment Agreement Request",
    description: "Propose a monthly payment plan to the IRS",
    icon: "📅",
    priceCents: 3900,
    productName: "Installment Agreement Request",
    productDescription:
      "A formal proposal to the IRS for a monthly installment payment plan.",
  },
  "innocent-spouse": {
    id: "innocent-spouse",
    name: "Innocent Spouse Relief",
    description: "Request relief from joint tax liability",
    icon: "🛡️",
    priceCents: 3900,
    productName: "Innocent Spouse Relief Request",
    productDescription:
      "A formal request for innocent spouse relief from joint tax liability under IRC § 6015.",
  },
  "offer-in-compromise": {
    id: "offer-in-compromise",
    name: "Offer in Compromise",
    description: "Settle tax debt for less than the full amount owed",
    icon: "🤝",
    priceCents: 3900,
    productName: "Offer in Compromise Letter",
    productDescription:
      "A formal offer to the IRS to settle your tax debt for less than the full amount owed.",
  },
};

export const LETTER_LIST: LetterConfig[] = Object.values(LETTERS);

export function getLetter(id: string): LetterConfig | undefined {
  return LETTERS[id as LetterType];
}

export interface LetterField {
  name: string;
  label: string;
  type?: "text" | "email" | "textarea" | "select";
  placeholder?: string;
  options?: { value: string; label: string }[];
}

export interface LetterWizardStep {
  title: string;
  fields: LetterField[];
}

export const LETTER_WIZARD_STEPS: Record<LetterType, LetterWizardStep[]> = {
  // All letter types share the same fields, just different templates at PDF time
  "irs-response": getSharedWizardSteps(),
  "penalty-abatement": getSharedWizardSteps(),
  "installment-agreement": getSharedWizardSteps(),
  "innocent-spouse": getSharedWizardSteps(),
  "offer-in-compromise": getSharedWizardSteps(),
};

function getSharedWizardSteps(): LetterWizardStep[] {
  return [
    {
      title: "Taxpayer Information",
      fields: [
        {
          name: "taxpayerName",
          label: "Your Full Name",
          placeholder: "John A. Smith",
        },
        {
          name: "taxpayerSSN",
          label: "SSN or ITIN (last 4 digits)",
          placeholder: "1234",
        },
        {
          name: "taxpayerAddress",
          label: "Street Address",
          placeholder: "123 Main Street",
        },
        {
          name: "taxpayerCity",
          label: "City",
          placeholder: "Anytown",
        },
        {
          name: "taxpayerState",
          label: "State",
          placeholder: "CA",
        },
        {
          name: "taxpayerZip",
          label: "ZIP Code",
          placeholder: "90210",
        },
        {
          name: "taxpayerPhone",
          label: "Phone Number",
          placeholder: "(555) 123-4567",
        },
        {
          name: "taxpayerEmail",
          label: "Email Address",
          type: "email",
          placeholder: "john@example.com",
        },
      ],
    },
    {
      title: "IRS Notice Details",
      fields: [
        {
          name: "noticeNumber",
          label: "IRS Notice Number",
          placeholder: "CP2000, CP14, CP501, etc.",
        },
        {
          name: "noticeDate",
          label: "Date on Notice",
          placeholder: "June 15, 2026",
        },
        {
          name: "taxYear",
          label: "Tax Year in Question",
          placeholder: "2024",
        },
        {
          name: "amountInQuestion",
          label: "Amount in Question ($)",
          placeholder: "5,000.00",
        },
      ],
    },
    {
      title: "Your Explanation",
      fields: [
        {
          name: "explanation",
          label: "Explain why you're writing to the IRS",
          type: "textarea",
          placeholder:
            "Describe your situation — why you disagree with the notice, why penalties should be waived, why you need a payment plan, etc. Be detailed and factual.",
        },
      ],
    },
  ];
}

export function getLetterFieldKeys(docType: LetterType): string[] {
  return LETTER_WIZARD_STEPS[docType].flatMap((step) =>
    step.fields.map((f) => f.name),
  );
}
