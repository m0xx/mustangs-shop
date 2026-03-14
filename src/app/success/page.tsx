import Link from "next/link";

export default function SuccessPage() {
    return (
        <main className="min-h-screen bg-mustang-black text-mustang-white flex items-center justify-center p-6 selection:bg-mustang-yellow selection:text-mustang-black relative overflow-hidden">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl h-[400px] bg-mustang-yellow/10 blur-[150px] rounded-full pointer-events-none" />

            <div className="relative z-10 text-center max-w-lg mx-auto space-y-8 bg-mustang-gray/20 border border-white/10 p-12 rounded-3xl backdrop-blur-xl">
                <div className="w-24 h-24 mx-auto bg-green-500/10 text-green-400 rounded-full flex items-center justify-center mb-8 border border-green-500/20 shadow-[0_0_30px_rgba(34,197,94,0.2)]">
                    <svg
                        className="w-12 h-12"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={3}
                            d="M5 13l4 4L19 7"
                        />
                    </svg>
                </div>

                <h1 className="text-4xl font-black uppercase tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-mustang-white to-gray-400">
                    Commande Confirmée !
                </h1>

                <p className="text-gray-400 text-lg">
                    Merci de soutenir les Mini Mustangs. Votre équipement sera bientôt prêt.
                    Un reçu de confirmation a été envoyé par Stripe.
                </p>

                <div className="pt-8 flex justify-center">
                    <Link
                        href="/"
                        className="px-8 py-4 bg-mustang-yellow text-mustang-black font-black uppercase tracking-widest rounded-xl hover:bg-[#e6b800] transition-colors shadow-[0_0_20px_rgba(255,204,0,0.3)] hover:shadow-[0_0_30px_rgba(255,204,0,0.5)]"
                    >
                        Retourner à la boutique
                    </Link>
                </div>
            </div>
        </main>
    );
}
