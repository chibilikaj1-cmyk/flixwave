import { X, Crown, Check } from 'lucide-react';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    desc: 'Get started with limited access',
    border: 'border-zinc-700',
    bg: 'bg-zinc-900/40',
    features: [
      { text: 'Browse all titles', ok: true },
      { text: 'SD quality (480p)', ok: true },
      { text: 'Watch with ads', ok: true },
      { text: 'HD & 4K quality', ok: false },
      { text: 'Ad-free experience', ok: false },
      { text: 'Download for offline', ok: false },
    ],
    cta: 'Current Plan',
    ctaClass: 'bg-zinc-800 text-zinc-500 cursor-not-allowed',
  },
  {
    name: 'Premium',
    price: '$3.99',
    period: 'per month',
    desc: 'Best for individuals',
    border: 'border-rose-500',
    bg: 'bg-rose-500/5',
    badge: '⭐ Most Popular',
    features: [
      { text: 'Browse all titles', ok: true },
      { text: 'HD quality (1080p)', ok: true },
      { text: 'Zero ads', ok: true },
      { text: 'Watch on 2 devices', ok: true },
      { text: 'Download for offline', ok: true },
      { text: '4K Ultra HD', ok: false },
    ],
    cta: 'Start Free Trial',
    ctaClass: 'bg-gradient-to-r from-rose-600 to-amber-500 text-white hover:opacity-90 shadow-lg shadow-rose-500/20',
  },
  {
    name: 'Ultra',
    price: '$7.99',
    period: 'per month',
    desc: 'Best for families',
    border: 'border-amber-500',
    bg: 'bg-amber-500/5',
    badge: '🔥 Best Value',
    features: [
      { text: 'Browse all titles', ok: true },
      { text: '4K Ultra HD', ok: true },
      { text: 'Zero ads', ok: true },
      { text: 'Watch on 4 devices', ok: true },
      { text: 'Download for offline', ok: true },
      { text: 'Exclusive Ultra content', ok: true },
    ],
    cta: 'Get Ultra',
    ctaClass: 'bg-gradient-to-r from-amber-500 to-amber-400 text-zinc-950 hover:opacity-90 font-black',
  },
];

export default function PricingModal({ isOpen, onClose }: PricingModalProps) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-zinc-950/90 backdrop-blur-md overflow-y-auto" onClick={onClose}>
      <div className="relative w-full max-w-4xl bg-zinc-950 rounded-3xl border border-zinc-800 shadow-2xl overflow-hidden my-8" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-5 right-5 z-10 w-9 h-9 bg-zinc-800 hover:bg-zinc-700 rounded-full flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
          <X className="w-5 h-5" />
        </button>
        <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-8 text-center border-b border-zinc-800">
          <div className="inline-flex items-center gap-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-4">
            <Crown className="w-3.5 h-3.5" /> FlixWave Premium
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-white mb-2">Unlock the Full Experience</h2>
          <p className="text-zinc-400 text-sm max-w-md mx-auto">HD streaming, zero ads, offline downloads — starting at just $3.99/month.</p>
        </div>
        <div className="p-6 md:p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {plans.map((plan, i) => (
              <div key={i} className={`relative rounded-2xl border-2 ${plan.border} ${plan.bg} p-6 flex flex-col`}>
                {'badge' in plan && plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-rose-600 to-amber-500 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest whitespace-nowrap">
                    {plan.badge}
                  </div>
                )}
                <div className="mb-5">
                  <h3 className="text-white font-black text-lg">{plan.name}</h3>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-3xl font-black text-white">{plan.price}</span>
                    <span className="text-zinc-500 text-xs">/{plan.period}</span>
                  </div>
                  <p className="text-zinc-500 text-xs mt-1">{plan.desc}</p>
                </div>
                <ul className="space-y-2.5 flex-1 mb-6">
                  {plan.features.map((f, j) => (
                    <li key={j} className={`flex items-center gap-2.5 text-xs ${f.ok ? 'text-zinc-300' : 'text-zinc-600 line-through'}`}>
                      <Check className={`w-3.5 h-3.5 shrink-0 ${f.ok ? 'text-emerald-400' : 'text-zinc-700'}`} />
                      {f.text}
                    </li>
                  ))}
                </ul>
                <button className={`w-full py-3 rounded-xl font-bold text-sm transition-all ${plan.ctaClass}`}>{plan.cta}</button>
              </div>
            ))}
          </div>
          <p className="text-center text-zinc-600 text-xs mt-6">🔒 Secure payment · Cancel anytime · No hidden fees</p>
        </div>
      </div>
    </div>
  );
}
