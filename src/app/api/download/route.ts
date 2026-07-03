import { NextRequest } from "next/server";
import PDFDocument from "pdfkit";
import { getStripe } from "@/lib/stripe";
import { getLetterFieldKeys, type LetterType } from "@/lib/letters";

export const runtime = "nodejs";

function esc(s: string): string {
  return s.replace(/[<>&"']/g, (c) =>
    ({ "<": "<", ">": ">", "&": "&", '"': '"', "'": "'" })[c] ?? c,
  );
}

function generatePdf(
  docType: LetterType,
  fields: Record<string, string>,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    const doc = new PDFDocument({ margin: 72, size: "LETTER" });

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const today = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const letterTitles: Record<LetterType, string> = {
      "irs-response": "RESPONSE TO IRS NOTICE",
      "penalty-abatement": "PENALTY ABATEMENT REQUEST",
      "installment-agreement": "INSTALLMENT AGREEMENT REQUEST",
      "innocent-spouse": "INNOCENT SPOUSE RELIEF REQUEST",
      "offer-in-compromise": "OFFER IN COMPROMISE",
    };

    const title = letterTitles[docType];

    // Header bar
    doc
      .rect(72, 72, doc.page.width - 144, 4)
      .fill("#1e3a8a");

    doc.moveDown(1);

    // Letterhead
    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .fillColor("#0f172a")
      .text(esc(fields.taxpayerName).toUpperCase());
    doc
      .font("Helvetica")
      .fontSize(10)
      .text(esc(fields.taxpayerAddress));
    doc
      .font("Helvetica")
      .fontSize(10)
      .text(
        `${esc(fields.taxpayerCity)}, ${esc(fields.taxpayerState)} ${esc(fields.taxpayerZip)}`,
      );
    doc.moveDown(0.3);
    doc.font("Helvetica").fontSize(10).text(`SSN/ITIN: xxx-xx-${esc(fields.taxpayerSSN)}`);
    doc.font("Helvetica").fontSize(10).text(`Phone: ${esc(fields.taxpayerPhone)}`);
    doc.font("Helvetica").fontSize(10).text(`Email: ${esc(fields.taxpayerEmail)}`);

    doc.moveDown(1.5);

    // Date
    doc.font("Helvetica").fontSize(10).text(today);

    doc.moveDown(1.5);

    // IRS Address Block
    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .text("Internal Revenue Service");
    doc.font("Helvetica").fontSize(10).text("Attn: Correspondence Examination");
    doc
      .font("Helvetica")
      .fontSize(10)
      .text("P.O. Box 24012");
    doc
      .font("Helvetica")
      .fontSize(10)
      .text("Fresno, CA 93779");

    doc.moveDown(1.5);

    // Re: line
    doc
      .font("Helvetica-Bold")
      .fontSize(10)
      .text(
        `Re: ${title}`,
      );
    doc.moveDown(0.3);
    doc
      .font("Helvetica")
      .fontSize(10)
      .text(
        `Taxpayer: ${esc(fields.taxpayerName)} | SSN/ITIN: xxx-xx-${esc(fields.taxpayerSSN)}`,
      );
    doc.moveDown(0.1);
    doc
      .font("Helvetica")
      .fontSize(10)
      .text(
        `IRS Notice: ${esc(fields.noticeNumber)} | Date: ${esc(fields.noticeDate)} | Tax Year: ${esc(fields.taxYear)}`,
      );
    if (fields.amountInQuestion) {
      doc
        .font("Helvetica")
        .fontSize(10)
        .text(`Amount in Question: $${esc(fields.amountInQuestion)}`);
    }

    doc.moveDown(1.5);

    // Salutation
    doc
      .font("Helvetica")
      .fontSize(10)
      .text("To Whom It May Concern:");
    doc.moveDown(1);

    // Body - varies by letter type
    doc.font("Helvetica").fontSize(10).lineGap(3);

    switch (docType) {
      case "irs-response":
        doc.text(
          `I am writing in response to IRS Notice ${esc(fields.noticeNumber)}, dated ${esc(fields.noticeDate)}, regarding my tax return for the tax year ${esc(fields.taxYear)}.`,
        );
        doc.moveDown(0.8);
        doc.text(esc(fields.explanation));
        doc.moveDown(0.8);
        doc.text(
          "I respectfully request that the IRS review the information provided and adjust my account accordingly. Please contact me at the phone number or address above if additional documentation is required.",
        );
        break;

      case "penalty-abatement":
        doc.text(
          `I am writing to request abatement of penalties assessed against me for the tax year ${esc(fields.taxYear)}, as referenced in IRS Notice ${esc(fields.noticeNumber)}, dated ${esc(fields.noticeDate)}.`,
        );
        doc.moveDown(0.8);
        doc.text(
          "I believe that the penalties should be waived under the IRS's reasonable cause provisions. The following facts demonstrate that I exercised ordinary business care and prudence but was nevertheless unable to comply with my tax obligations:",
        );
        doc.moveDown(0.8);
        doc.text(esc(fields.explanation));
        doc.moveDown(0.8);
        doc.text(
          "I respectfully request that you abate the assessed penalties in the amount of $" +
            esc(fields.amountInQuestion || "the assessed amount") +
            ". I have attached supporting documentation for your review. Please contact me if you need any additional information.",
        );
        break;

      case "installment-agreement":
        doc.text(
          `I am writing to request an installment agreement to pay my outstanding tax liability for the tax year ${esc(fields.taxYear)}, as referenced in IRS Notice ${esc(fields.noticeNumber)}, dated ${esc(fields.noticeDate)}.`,
        );
        doc.moveDown(0.8);
        doc.text(esc(fields.explanation));
        doc.moveDown(0.8);
        doc.text(
          `The total amount owed is $${esc(fields.amountInQuestion || "the assessed amount")}. I propose to pay this debt in monthly installments in an amount that I can afford based on my current financial situation. I am prepared to submit a completed Form 9465 (Installment Agreement Request) and Collection Information Statement (Form 433-F) upon request.`,
        );
        doc.moveDown(0.8);
        doc.text(
          "I respectfully request that the IRS consider this proposal and contact me to finalize the terms of the installment agreement.",
        );
        break;

      case "innocent-spouse":
        doc.text(
          `I am writing to request innocent spouse relief from joint tax liability for the tax year ${esc(fields.taxYear)}, as referenced in IRS Notice ${esc(fields.noticeNumber)}, dated ${esc(fields.noticeDate)}.`,
        );
        doc.moveDown(0.8);
        doc.text(
          "Under Internal Revenue Code § 6015, I am requesting relief because the understatement of tax (or underpayment) is attributable to my spouse (or former spouse), and it would be inequitable to hold me liable. The following facts support my request:",
        );
        doc.moveDown(0.8);
        doc.text(esc(fields.explanation));
        doc.moveDown(0.8);
        doc.text(
          "I did not know, and had no reason to know, that there was an understatement of tax on our joint return. Taking into account all the facts and circumstances, it would be unfair to hold me liable for the understatement of tax. I am prepared to submit Form 8857 (Request for Innocent Spouse Relief) upon request.",
        );
        break;

      case "offer-in-compromise":
        doc.text(
          `I am writing to submit an Offer in Compromise to settle my outstanding tax liability for the tax year ${esc(fields.taxYear)}, as referenced in IRS Notice ${esc(fields.noticeNumber)}, dated ${esc(fields.noticeDate)}.`,
        );
        doc.moveDown(0.8);
        doc.text(
          "Pursuant to Internal Revenue Code § 7122, I am offering to compromise my tax debt based on doubt as to collectibility (or effective tax administration). I believe the amount offered represents the maximum I can pay, considering my current financial circumstances:",
        );
        doc.moveDown(0.8);
        doc.text(esc(fields.explanation));
        doc.moveDown(0.8);
        doc.text(
          "I respectfully request that the IRS consider this offer. I am prepared to submit a completed Form 656 (Offer in Compromise) and Form 433-A (Collection Information Statement) upon request. I understand that the IRS may require additional financial documentation to evaluate my offer.",
        );
        break;
    }

    doc.moveDown(1.5);

    // Closing
    doc.text("Sincerely,");
    doc.moveDown(2);
    doc.font("Helvetica-Bold").text(esc(fields.taxpayerName));
    doc.font("Helvetica").text(esc(fields.taxpayerAddress));
    doc
      .font("Helvetica")
      .text(
        `${esc(fields.taxpayerCity)}, ${esc(fields.taxpayerState)} ${esc(fields.taxpayerZip)}`,
      );
    doc.font("Helvetica").text(`SSN/ITIN: xxx-xx-${esc(fields.taxpayerSSN)}`);
    doc.font("Helvetica").text(`Phone: ${esc(fields.taxpayerPhone)}`);
    doc.font("Helvetica").text(`Email: ${esc(fields.taxpayerEmail)}`);

    // Footer
    doc.moveDown(2);
    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor("#94a3b8")
      .text(`Generated by IRSLetter.com — ${today}`, { align: "center" });
    doc.moveDown(0.3);
    doc
      .font("Helvetica")
      .fontSize(7)
      .fillColor("#94a3b8")
      .text(
        "Disclaimer: IRS Letter generates document templates. We are not a law firm or tax advisory service. This document does not constitute legal or tax advice.",
        { align: "center" },
      );
    doc
      .rect(72, doc.page.height - 72, doc.page.width - 144, 2)
      .fill("#1e3a8a");

    doc.end();
  });
}

export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get("session_id");
  if (!sessionId) {
    return Response.json({ error: "Missing session_id." }, { status: 400 });
  }

  let session;
  try {
    const stripe = getStripe();
    session = await stripe.checkout.sessions.retrieve(sessionId);
  } catch {
    return Response.json({ error: "Session not found." }, { status: 404 });
  }

  if (session.payment_status !== "paid") {
    return Response.json(
      { error: "Payment not completed for this session." },
      { status: 402 },
    );
  }

  const metadata = session.metadata ?? {};
  const docType = (metadata.docType as LetterType) || "irs-response";

  const fieldKeys = getLetterFieldKeys(docType);
  const fields: Record<string, string> = {};
  for (const key of fieldKeys) {
    if (typeof metadata[key] === "string") {
      fields[key] = metadata[key];
    }
  }

  if (!fields.taxpayerName) {
    return Response.json(
      { error: "Letter details are missing from this session." },
      { status: 422 },
    );
  }

  const pdfBuffer = await generatePdf(docType, fields);

  const filenames: Record<LetterType, string> = {
    "irs-response": "irs-response-letter.pdf",
    "penalty-abatement": "penalty-abatement-request.pdf",
    "installment-agreement": "installment-agreement-request.pdf",
    "innocent-spouse": "innocent-spouse-relief-request.pdf",
    "offer-in-compromise": "offer-in-compromise-letter.pdf",
  };

  return new Response(pdfBuffer as unknown as BodyInit, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filenames[docType]}"`,
      "Cache-Control": "no-store",
    },
  });
}
