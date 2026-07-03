import { NextRequest } from "next/server";
import { getStripe } from "@/lib/stripe";
import type { LetterType } from "@/lib/letters";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return new Response("STRIPE_WEBHOOK_SECRET is not set", { status: 500 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return new Response("Missing stripe-signature header", { status: 400 });
  }

  const payload = await request.text();

  let event;
  try {
    const stripe = getStripe();
    event = stripe.webhooks.constructEvent(payload, signature, secret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid signature";
    return new Response(`Webhook error: ${message}`, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const metadata = session.metadata ?? {};
    const docType = (metadata.docType as LetterType) || "irs-response";

    console.log(
      `[webhook] checkout.session.completed for ${session.id} ` +
        `(docType: ${docType}, customer: ${metadata.taxpayerEmail ?? "unknown"})`,
    );
    // PDF is generated on-demand in /api/download — no storage required.
  }

  return new Response("Success", { status: 200 });
}
