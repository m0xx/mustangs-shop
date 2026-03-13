"use client";

import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";

// Make sure to set NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY in your .env.local
const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || ""
);

const PRODUCTS = [
  { id: "sweatshirt", name: "Mustangs Sweatshirt", price: 45 },
  { id: "polo", name: "Mustangs Polo", price: 35 },
  { id: "tshirt", name: "Mustangs T-Shirt", price: 25 },
  { id: "hat", name: "Mustangs Hat", price: 20 },
];

export default function Home() {
  const [playerName, setPlayerName] = useState("");
  const [team, setTeam] = useState("1");
  const [cart, setCart] = useState<{ [key: string]: number }>({
    sweatshirt: 0,
    polo: 0,
    tshirt: 0,
    hat: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleQuantityChange = (id: string, delta: number) => {
    setCart((prev) => {
      const current = prev[id];
      const next = current + delta;
      if (next < 0) return prev;
      return { ...prev, [id]: next };
    });
  };

  const totalItems = Object.values(cart).reduce((a, b) => a + b, 0);
  const totalPrice = PRODUCTS.reduce(
    (total, product) => total + product.price * cart[product.id],
    0
  );

  const handleCheckout = async () => {
    if (!playerName.trim()) {
      setError("Please enter the player's name.");
      return;
    }
    if (totalItems === 0) {
      setError("Please add at least one item to your order.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const items = PRODUCTS.map((product) => ({
        price_data: {
          currency: "usd",
          product_data: {
            name: product.name,
          },
          unit_amount: product.price * 100, // Stripe expects cents
        },
        quantity: cart[product.id],
      })).filter((item) => item.quantity > 0);

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          metadata: {
            playerName,
            team,
          },
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create checkout session");
      }

      const { sessionId } = await response.json();
      const stripe = await stripePromise;

      if (!stripe) {
        throw new Error("Stripe failed to initialize");
      }

      // @ts-ignore
      const { error: stripeError } = await stripe.redirectToCheckout({
        sessionId,
      });

      if (stripeError) {
        throw stripeError;
      }
    } catch (err: any) {
      console.error(err);
      setError("An error occurred during checkout. Please try again.");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-mustang-black text-mustang-white selection:bg-mustang-yellow selection:text-mustang-black">
      {/* Header */}
      <header className="fixed top-0 w-full bg-mustang-black/80 backdrop-blur-md z-50 border-b border-mustang-yellow/20">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Logo placeholder - using CSS to mimic the logo */}
            <div className="w-12 h-12 rounded-full border-2 border-mustang-yellow bg-mustang-black flex items-center justify-center font-bold text-mustang-yellow text-2xl shadow-[0_0_15px_rgba(255,204,0,0.3)]">
              M
            </div>
            <div>
              <h1 className="text-xl font-black tracking-widest uppercase text-mustang-white">
                Mini Mustangs
              </h1>
              <p className="text-xs text-mustang-yellow uppercase tracking-widest font-bold">
                Est. 2011 • Official Gear
              </p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2">
            <span className="text-sm font-medium text-gray-400 uppercase tracking-wide">
              Total Order
            </span>
            <span className="text-lg font-bold text-mustang-yellow">
              ${totalPrice}
            </span>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="relative pt-32 pb-16 px-6 max-w-6xl mx-auto">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[300px] bg-mustang-yellow/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="relative z-10 space-y-4">
          <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tight">
            Gear Up <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-mustang-yellow to-yellow-600">
              For The Season
            </span>
          </h2>
          <p className="max-w-xl text-gray-400 text-lg">
            Order your official Mini Mustangs apparel. Select your team, enter
            your name, and choose your gear.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pb-24 grid lg:grid-cols-[1fr_400px] gap-12 relative z-10">
        {/* Catalog */}
        <section className="space-y-8">
          <h3 className="text-2xl font-bold border-b border-mustang-yellow/20 pb-2 uppercase tracking-wide">
            Select Items
          </h3>
          <div className="grid sm:grid-cols-2 gap-6">
            {PRODUCTS.map((product) => (
              <div
                key={product.id}
                className="group bg-mustang-gray/30 border border-white/5 rounded-2xl overflow-hidden hover:border-mustang-yellow/50 transition-all duration-300 hover:shadow-[0_8px_30px_rgba(255,204,0,0.1)] flex flex-col"
              >
                {/* Image Placeholder */}
                <div className="aspect-square bg-mustang-black/50 p-6 flex flex-col items-center justify-center relative overflow-hidden group-hover:bg-mustang-black/80 transition-colors">
                  <div className="w-32 h-32 rounded-full border border-mustang-yellow/30 bg-mustang-black flex items-center justify-center relative z-10 transform group-hover:scale-105 transition-transform duration-500">
                    <span className="text-5xl font-bold text-mustang-yellow">
                      M
                    </span>
                  </div>
                  <div className="absolute bottom-4 text-xs tracking-[0.2em] font-bold text-gray-500 uppercase opacity-60">
                    {product.name}
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between gap-6 bg-gradient-to-b from-transparent to-mustang-black/50">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-lg uppercase tracking-wide text-gray-200">
                      {product.name}
                    </h4>
                    <span className="text-mustang-yellow font-bold text-xl">
                      ${product.price}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-auto bg-black/40 rounded-full p-1 border border-white/5">
                    <button
                      onClick={() => handleQuantityChange(product.id, -1)}
                      disabled={cart[product.id] === 0}
                      className="w-10 h-10 rounded-full flex items-center justify-center text-xl font-bold hover:bg-mustang-yellow hover:text-mustang-black transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-white"
                    >
                      -
                    </button>
                    <span className="w-12 text-center font-bold text-lg">
                      {cart[product.id]}
                    </span>
                    <button
                      onClick={() => handleQuantityChange(product.id, 1)}
                      className="w-10 h-10 rounded-full flex items-center justify-center text-xl font-bold hover:bg-mustang-yellow hover:text-mustang-black transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Checkout Panel */}
        <section className="relative">
          <div className="sticky top-32 bg-mustang-gray/20 border border-white/10 rounded-3xl p-8 backdrop-blur-xl shadow-2xl">
            <h3 className="text-xl font-bold mb-6 uppercase tracking-wide border-b border-white/10 pb-4">
              Order Details
            </h3>

            <div className="space-y-6 mb-8">
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-gray-400 font-bold ml-1">
                  Player Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. John Doe"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mustang-yellow focus:ring-1 focus:ring-mustang-yellow transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-gray-400 font-bold ml-1">
                  Team
                </label>
                <div className="relative">
                  <select
                    value={team}
                    onChange={(e) => setTeam(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white appearance-none focus:outline-none focus:border-mustang-yellow focus:ring-1 focus:ring-mustang-yellow transition-all"
                  >
                    <option value="1">Team 1</option>
                    <option value="2">Team 2</option>
                    <option value="3">Team 3</option>
                    <option value="4">Team 4</option>
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-mustang-yellow">
                    ▼
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-black/40 rounded-2xl p-6 mb-8 border border-white/5">
              <div className="flex justify-between items-center text-gray-300 mb-2">
                <span>Total Items</span>
                <span className="font-bold">{totalItems}</span>
              </div>
              <div className="w-full h-px bg-white/10 my-4" />
              <div className="flex justify-between items-end">
                <span className="text-sm uppercase tracking-wider text-gray-400 font-bold">
                  Total
                </span>
                <span className="text-4xl font-black text-mustang-yellow">
                  ${totalPrice}
                </span>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl text-sm mb-6 text-center">
                {error}
              </div>
            )}

            <button
              onClick={handleCheckout}
              disabled={loading || totalItems === 0}
              className="w-full bg-mustang-yellow text-mustang-black font-black text-lg py-4 rounded-xl uppercase tracking-widest hover:bg-[#e6b800] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(255,204,0,0.3)] hover:shadow-[0_0_30px_rgba(255,204,0,0.5)] flex items-center justify-center pt-5 pb-4"
            >
              {loading ? (
                <span className="inline-block border-2 border-mustang-black border-r-transparent rounded-full w-6 h-6 animate-spin"></span>
              ) : (
                "Proceed to Payment"
              )}
            </button>
            <p className="text-center text-xs text-gray-500 mt-4 flex items-center justify-center gap-1">
              <span>Secure checkout powered by Stripe</span>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
