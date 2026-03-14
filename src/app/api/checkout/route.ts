import { NextResponse } from "next/server";
import Stripe from "stripe";

// Initialize Stripe. We assert the key exists. 
// In a real production app, handle missing keys gracefully.
// @ts-ignore
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
    apiVersion: "2024-06-20", // Use the latest API version or your account's default
});

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { items, metadata } = body;

        if (!items || items.length === 0) {
            return NextResponse.json(
                { error: "No items provided" },
                { status: 400 }
            );
        }

        // Determine the base URL for redirection
        // We use headers.get('origin') if available, else localhost for dev
        const headers = request.headers;
        const origin = headers.get("origin") || "http://localhost:3000";

        // Create Checkout Sessions from body params
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items: items,
            mode: "payment",
            success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${origin}/?canceled=true`,
            metadata: {
                playerName: metadata.playerName,
                team: metadata.team,
            },
        });

        return NextResponse.json({ url: session.url });
    } catch (err: any) {
        console.error("Error creating stripe session", err);
        return NextResponse.json(
            { error: err.message || "Internal Server Error" },
            { status: err.statusCode || 500 }
        );
    }
}
