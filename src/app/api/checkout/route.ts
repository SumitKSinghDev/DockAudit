import { NextResponse } from "next/server";
import Stripe from "stripe";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      plan?: string;
      customerEmail?: string;
      customerName?: string;
    };
    const plan = body.plan === "scale" ? "scale" : "growth";
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    // 1. Dodo Payments (Recommended for India & global Merchant of Record)
    const dodoKey = process.env.DODO_PAYMENTS_API_KEY;
    const dodoProductId =
      plan === "scale"
        ? process.env.DODO_PRODUCT_SCALE
        : process.env.DODO_PRODUCT_GROWTH;

    if (dodoKey && dodoProductId) {
      const isTest = process.env.DODO_PAYMENTS_ENVIRONMENT === "test_mode";
      const endpoint = isTest
        ? "https://test.dodopayments.com/checkouts"
        : "https://live.dodopayments.com/checkouts";

      const dodoRes = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${dodoKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product_cart: [{ product_id: dodoProductId, quantity: 1 }],
          ...(body.customerEmail
            ? {
                customer: {
                  email: body.customerEmail,
                  name: body.customerName || body.customerEmail.split("@")[0],
                },
              }
            : {}),
          return_url: `${appUrl}/app?upgraded=1`,
        }),
      });

      const dodoData = (await dodoRes.json()) as {
        checkout_url?: string;
        message?: string;
        error?: string;
      };

      if (!dodoRes.ok || !dodoData.checkout_url) {
        return NextResponse.json(
          {
            error:
              dodoData.message ||
              dodoData.error ||
              "Failed to create Dodo Payments checkout session.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        configured: true,
        provider: "dodo",
        url: dodoData.checkout_url,
      });
    }

    // 2. Stripe Checkout (For US/UK/EU or invite-approved accounts)
    const secretKey = process.env.STRIPE_SECRET_KEY;
    const priceId =
      plan === "scale"
        ? process.env.STRIPE_PRICE_SCALE
        : process.env.STRIPE_PRICE_GROWTH;

    if (!secretKey) {
      return NextResponse.json({
        configured: false,
        message:
          "Payment gateway not configured yet. Set DODO_PAYMENTS_API_KEY + DODO_PRODUCT_GROWTH / DODO_PRODUCT_SCALE (recommended in India) or STRIPE_SECRET_KEY in your environment variables.",
      });
    }

    const stripe = new Stripe(secretKey);

    const lineItem: Stripe.Checkout.SessionCreateParams.LineItem = priceId
      ? { price: priceId, quantity: 1 }
      : {
          price_data: {
            currency: "usd",
            recurring: { interval: "month" },
            product_data: {
              name:
                plan === "scale"
                  ? "DockAudit Scale & Agency Plan"
                  : "DockAudit Growth Brand Plan",
              description:
                "Unlimited 3PL & parcel invoice audits with 1-click dispute CSV/email exports.",
            },
            unit_amount: plan === "scale" ? 19900 : 7900,
          },
          quantity: 1,
        };

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [lineItem],
      success_url: `${appUrl}/app?upgraded=1`,
      cancel_url: `${appUrl}/pricing?canceled=1`,
      allow_promotion_codes: true,
    });

    return NextResponse.json({
      configured: true,
      provider: "stripe",
      url: session.url,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to initialize checkout.",
      },
      { status: 500 }
    );
  }
}
