import { X, Zap, Crown } from 'lucide-react';

interface PremiumModalProps {
  onClose: () => void;
}

export default function PremiumModal({ onClose }: PremiumModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="relative bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-600 rounded-full mb-4">
            <Crown className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-xl font-bold mb-2">Bulk Download Unlocked with Premium</h3>
          <p className="text-slate-400 text-sm">
            Free single file optimizer active. Upgrade to Pro for folder uploads, batch processing, and bulk downloads.
          </p>
        </div>

        <div className="space-y-3 mb-6">
          {[
            'Process 100+ SVGs at once',
            'Bulk folder upload support',
            'Download all optimized files as ZIP',
            'Preset optimization profiles',
            'Priority processing queue',
          ].map((feature, i) => (
            <div key={i} className="flex items-center gap-3 text-sm">
              <Zap className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span className="text-slate-300">{feature}</span>
            </div>
          ))}
        </div>

        <div className="bg-slate-800/50 rounded-lg p-4 mb-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-bold">Pro Developer</p>
              <p className="text-slate-400 text-sm">Billed monthly</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-emerald-400">$9</p>
              <p className="text-slate-400 text-sm">/month</p>
            </div>
          </div>
        </div>

        <button className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-semibold rounded-lg transition-all transform hover:scale-[1.02]">
          Upgrade to Pro
        </button>

        <p className="text-center text-xs text-slate-500 mt-3">
          Free tier: Single file optimization only
        </p>
      </div>
    </div>
  );
}
