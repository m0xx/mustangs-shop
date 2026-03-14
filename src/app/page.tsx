"use client";

import { useState } from "react";
import Image from "next/image";

type Product = {
  id: string;
  name: string;
  price: number;
  image: string;
  mandatory?: boolean;
};

const JUNIOR_PRODUCTS: Product[] = [
  { id: "sweatshirt", name: "Coton Ouaté Mustangs (Junior)", price: 45, image: "/images/sweatshirt.png", mandatory: true },
  { id: "shorts", name: "Shorts Mustangs (Junior)", price: 30, image: "/images/shorts.png" },
  { id: "polo", name: "Polo Mustangs (Junior)", price: 35, image: "/images/polo.png" },
  { id: "tshirt", name: "T-Shirt Mustangs (Junior)", price: 25, image: "/images/tshirt.png" },
  { id: "hat", name: "Casquette Mustangs (Junior)", price: 20, image: "/images/hat.png", mandatory: true },
];

const ADULT_PRODUCTS: Product[] = [
  { id: "hat_adult", name: "Casquette Mustangs (Adulte)", price: 20, image: "/images/hat.png" },
];

const ALL_PRODUCTS = [...JUNIOR_PRODUCTS, ...ADULT_PRODUCTS];

export default function Home() {
  const [playerName, setPlayerName] = useState("");
  const [team, setTeam] = useState("Mini Mustangs 2016");
  const [cart, setCart] = useState<{ [key: string]: number }>({
    "sweatshirt": 1,
    "hat": 1,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const addToCart = (productId: string) => {
    const product = ALL_PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    setCart((prev) => ({
      ...prev,
      [productId]: (prev[productId] || 0) + 1,
    }));
  };

  const removeFromCart = (productId: string) => {
    const product = ALL_PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    setCart((prev) => {
      const current = prev[productId] || 0;
      const minQty = product.mandatory ? 1 : 0;

      // don't allow removal if it's the mandatory minimum
      if (current <= minQty) {
        return prev;
      }

      if (current <= 1 && minQty === 0) {
        const newCart = { ...prev };
        delete newCart[productId];
        return newCart;
      }

      return { ...prev, [productId]: current - 1 };
    });
  };

  const totalItems = Object.values(cart).reduce((a, b) => a + b, 0);
  const totalPrice = Object.entries(cart).reduce((total, [productId, qty]) => {
    const p = ALL_PRODUCTS.find(x => x.id === productId);
    return total + (p ? p.price * qty : 0);
  }, 0);

  const handleCheckout = async () => {
    if (!playerName.trim()) {
      setError("Veuillez entrer le nom du joueur.");
      return;
    }
    if (totalItems === 0) {
      setError("Veuillez ajouter au moins un article à votre commande.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const items = Object.entries(cart)
        .filter(([_, qty]) => qty > 0)
        .map(([productId, qty]) => {
          const product = ALL_PRODUCTS.find((p) => p.id === productId);
          if (!product) return null;
          return {
            price_data: {
              currency: "usd",
              product_data: {
                name: product.name,
              },
              unit_amount: product.price * 100,
            },
            quantity: qty,
          };
        })
        .filter((item) => item !== null);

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

      const { url } = await response.json();

      if (url) {
        window.location.href = url;
      } else {
        throw new Error("No checkout URL returned from Stripe");
      }
    } catch (err: any) {
      console.error(err);
      setError("Une erreur est survenue lors du paiement. Veuillez réessayer.");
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
                Équipement Officiel
              </p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2">
            <span className="text-sm font-medium text-gray-400 uppercase tracking-wide">
              Total Commande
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
            Équipez-vous <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-mustang-yellow to-yellow-600">
              Pour Le Printemps
            </span>
          </h2>
          <p className="max-w-xl text-gray-400 text-lg">
            Commandez vos vêtements officiels des Mini Mustangs. Sélectionnez votre équipe,
            entrez votre nom et choisissez votre équipement.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pb-24 grid lg:grid-cols-[1fr_400px] gap-12 relative z-10">
        {/* Catalog */}
        <section className="space-y-12">
          {/* Junior Section */}
          <div>
            <h3 className="text-2xl font-bold border-b border-mustang-yellow/20 pb-2 uppercase tracking-wide mb-6">
              Articles Junior
            </h3>
            <div className="grid sm:grid-cols-2 gap-6">
              {JUNIOR_PRODUCTS.map((product) => {
                return (
                  <div
                    key={product.id}
                    className="group bg-mustang-gray/30 border border-white/5 rounded-2xl overflow-hidden hover:border-mustang-yellow/50 transition-all duration-300 hover:shadow-[0_8px_30px_rgba(255,204,0,0.1)] flex flex-col"
                  >
                    {/* Product Image */}
                    <div className="aspect-square bg-white flex flex-col items-center justify-center relative overflow-hidden transition-colors">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-contain p-4 transform group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between gap-6 bg-gradient-to-b from-transparent to-mustang-black/50">
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold text-lg leading-tight uppercase tracking-wide text-gray-200">
                          {product.name}
                          {product.mandatory && (
                            <span className="block text-xs text-mustang-yellow mt-1">
                              * Obligatoire
                            </span>
                          )}
                        </h4>
                        <span className="text-mustang-yellow font-bold text-xl ml-4 whitespace-nowrap">
                          ${product.price}
                        </span>
                      </div>

                      <div className="flex bg-black/40 rounded-full p-1 border border-white/5 mx-auto w-full group-hover:border-mustang-yellow/50 transition-colors">
                        <button
                          onClick={() => addToCart(product.id)}
                          className="w-full h-10 rounded-full flex gap-2 items-center justify-center font-bold uppercase tracking-wider text-sm hover:bg-mustang-yellow hover:text-mustang-black transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                          Ajouter
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Adult Section */}
          <div>
            <h3 className="text-2xl font-bold border-b border-mustang-yellow/20 pb-2 uppercase tracking-wide mb-6">
              Articles Adulte
            </h3>
            <div className="grid sm:grid-cols-2 gap-6">
              {ADULT_PRODUCTS.map((product) => {
                return (
                  <div
                    key={product.id}
                    className="group bg-mustang-gray/30 border border-white/5 rounded-2xl overflow-hidden hover:border-mustang-yellow/50 transition-all duration-300 hover:shadow-[0_8px_30px_rgba(255,204,0,0.1)] flex flex-col"
                  >
                    {/* Product Image */}
                    <div className="aspect-square bg-white flex flex-col items-center justify-center relative overflow-hidden transition-colors">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-contain p-4 transform group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between gap-6 bg-gradient-to-b from-transparent to-mustang-black/50">
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold text-lg leading-tight uppercase tracking-wide text-gray-200">
                          {product.name}
                        </h4>
                        <span className="text-mustang-yellow font-bold text-xl ml-4 whitespace-nowrap">
                          ${product.price}
                        </span>
                      </div>

                      <div className="flex bg-black/40 rounded-full p-1 border border-white/5 mx-auto w-full group-hover:border-mustang-yellow/50 transition-colors mt-auto">
                        <button
                          onClick={() => addToCart(product.id)}
                          className="w-full h-10 rounded-full flex gap-2 items-center justify-center font-bold uppercase tracking-wider text-sm hover:bg-mustang-yellow hover:text-mustang-black transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                          Ajouter
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Checkout Panel */}
        <section className="relative">
          <div className="sticky top-32 bg-mustang-gray/20 border border-white/10 rounded-3xl p-8 backdrop-blur-xl shadow-2xl">
            <h3 className="text-xl font-bold mb-6 uppercase tracking-wide border-b border-white/10 pb-4">
              Détails de la Commande
            </h3>

            <div className="space-y-6 mb-8">
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-gray-400 font-bold ml-1">
                  Nom du Joueur
                </label>
                <input
                  type="text"
                  placeholder="ex. Lane Hutson"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mustang-yellow focus:ring-1 focus:ring-mustang-yellow transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-gray-400 font-bold ml-1">
                  Équipe
                </label>
                <div className="relative">
                  <select
                    value={team}
                    onChange={(e) => setTeam(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white appearance-none focus:outline-none focus:border-mustang-yellow focus:ring-1 focus:ring-mustang-yellow transition-all"
                  >
                    <option value="Mini Mustangs 2016">Mini Mustangs 2016</option>
                    <option value="Mini Mustangs 2017">Mini Mustangs 2017</option>
                    <option value="Mini Mustangs 2018">Mini Mustangs 2018</option>
                    <option value="Mini Mustangs 2019">Mini Mustangs 2019</option>
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-mustang-yellow">
                    ▼
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-black/40 rounded-2xl p-6 mb-8 border border-white/5 flex flex-col flex-1 min-h-[300px] max-h-[60vh]">
              <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 border-b border-white/10 pb-4">Panier</h4>
              <div className="space-y-4 mb-4 overflow-y-auto pr-2 flex-col flex-1 relative">
                {Object.keys(cart).length === 0 ? (
                  <div className="absolute inset-0 flex items-center justify-center text-gray-500 italic text-sm">
                    Votre panier est vide.
                  </div>
                ) : (
                  Object.entries(cart)
                    .filter(([_, qty]) => qty > 0)
                    .map(([productId, qty]) => {
                      const p = ALL_PRODUCTS.find((x) => x.id === productId);
                      if (!p) return null;

                      const isMandatoryRestricted =
                        p.mandatory && qty === 1;

                      return (
                        <div
                          key={productId}
                          className="flex justify-between text-sm text-gray-200 items-center group/item bg-mustang-gray/20 p-4 rounded-xl border border-white/5 relative hover:border-white/10 transition-colors"
                        >
                          <div className="flex-1 pr-6 flex flex-col">
                            <span className="font-bold text-base">
                              {p.name}
                            </span>
                            <div className="flex items-center gap-3 mt-2 text-gray-400 text-xs">
                              <span>QTÉ: {qty}</span>
                              <span>${p.price * qty}</span>
                            </div>
                          </div>

                          <button
                            onClick={() => removeFromCart(productId)}
                            disabled={isMandatoryRestricted}
                            title={isMandatoryRestricted ? "Cet article est obligatoire" : "Retirer"}
                            className="text-gray-500 hover:text-red-400 hover:bg-red-400/10 p-2 rounded-lg transition-colors disabled:opacity-30 disabled:hover:text-gray-500 disabled:hover:bg-transparent"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </div>
                      );
                    })
                )}
              </div>

              <div className="flex justify-between items-center text-gray-300 pt-4 border-t border-white/10">
                <span>Total Articles</span>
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
                "Procéder au Paiement"
              )}
            </button>
            <p className="text-center text-xs text-gray-500 mt-4 flex items-center justify-center gap-1">
              <span>Paiement sécurisé par Stripe</span>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
