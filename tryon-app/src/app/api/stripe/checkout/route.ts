import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { stripe, PLAN_CONFIG, type PlanKey } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";

/** POST /api/stripe/checkout — create a Stripe Checkout Session */
export async function POST(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const plan = (body.plan as string)?.toUpperCase() as PlanKey;

    if (!plan || !PLAN_CONFIG[plan] || plan === "FREE") {
      return NextResponse.json(
        { error: "Invalid plan. Choose BASIC or PRO." },
        { status: 400 },
      );
    }

    const planConfig = PLAN_CONFIG[plan];
    if (!planConfig.priceId) {
      return NextResponse.json(
        { error: "Stripe price not configured for this plan. Set STRIPE_BASIC_PRICE_ID / STRIPE_PRO_PRICE_ID in env." },
        { status: 500 },
      );
    }

    // Get or create Stripe customer
    let user = await prisma.user.findUnique({ where: { clerkId } });
    let customerId = user?.stripeCustomerId;

    if (!customerId) {
      const customer = await stripe.customers.create({
        metadata: { clerkId },
      });
      customerId = customer.id;

      if (user) {
        await prisma.user.update({
          where: { id: user.id },
          data: { stripeCustomerId: customerId },
        });
      }
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      line_items: [{ price: planConfig.priceId, quantity: 1 }],
      success_url: `${appUrl}/tryon?upgraded=true`,
      cancel_url: `${appUrl}/pricing`,
      metadata: { clerkId, plan },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("Stripe checkout error:", err);
    const message = err instanceof Error ? err.message : "Checkout failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
