import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { Check, X, Zap, Crown, Shield, Download } from 'lucide-react';
import FAQSection from '../components/FAQSection';

function ClockIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
      <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Perfect for individual developers and occasional use',
    cta: 'Get Started Free',
    ctaLink: '/',
    ctaStyle: 'bg-slate-700 hover:bg-slate-600 text-white',
    features: [
      { text: 'Unlimited SVG optimization', included: true },
      { text: 'Metadata stripping', included: true },
      { text: 'Coordinate truncation', included: true },
      { text: 'currentColor conversion', included: true },
      { text: 'ViewBox editing', included: true },
      { text: 'SVG to React export', included: true },
      { text: 'CSS Data URI export', included: true },
      { text: 'Single file processing', included: true },
      { text: 'Batch processing (100+ files)', included: false },
      { text: 'Folder upload', included: false },
      { text: 'ZIP download', included: false },
      { text: 'Priority support', included: false },
    ],
  },
  {
    name: 'Pro Developer',
    price: '$9',
    period: 'per month',
    description: 'For teams, agencies, and power users who need bulk features',
    cta: 'Upgrade to Pro',
    ctaLink: '/pricing',
    ctaStyle: 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white',
    popular: true,
    features: [
      { text: 'Everything in Free', included: true },
      { text: 'Metadata stripping', included: true },
      { text: 'Coordinate truncation', included: true },
      { text: 'currentColor conversion', included: true },
      { text: 'ViewBox editing', included: true },
      { text: 'SVG to React export', included: true },
      { text: 'CSS Data URI export', included: true },
      { text: 'Single file processing', included: true },
      { text: 'Batch processing (100+ files)', included: true },
      { text: 'Folder upload', included: true },
      { text: 'ZIP download', included: true },
      { text: 'Priority support', included: true },
    ],
  },
];

export default function Pricing() {
  return (
    <div className="min-h-screen">
      <SEOHead
        title="Pricing - SVG Optimization Plans"
        description="Free SVG optimizer for developers. Upgrade to Pro for bulk processing, folder uploads, and batch downloads. Simple pricing at $9/month for Pro Developer plan."
        keywords="svg optimizer pricing, svg minifier cost, bulk svg processing, svg optimization subscription"
      />

      <div className="max-w-5xl mx-auto px-4 py-12 lg:px-6 lg:py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl lg:text-4xl font-bold mb-4">
            Simple, Developer-First <span className="text-emerald-400">Pricing</span>
          </h1>
          <p className="text-slate-400 max-w-xl mx-auto">
            Free tier includes all core optimization features. Pro adds bulk processing for teams who manage icon libraries.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative bg-slate-900/50 border rounded-2xl p-6 lg:p-8 ${
                plan.popular
                  ? 'border-amber-500/50 shadow-lg shadow-amber-500/10'
                  : 'border-slate-800'
              }`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-xs font-medium rounded-full">
                    <Crown className="w-3 h-3" />
                    Most Popular
                  </span>
                </div>
              )}

              {/* Plan Header */}
              <div className="mb-6">
                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-slate-500">/{plan.period}</span>
                </div>
                <p className="text-sm text-slate-400 mt-2">{plan.description}</p>
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    {feature.included ? (
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center">
                        <Check className="w-3 h-3 text-emerald-400" />
                      </span>
                    ) : (
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-slate-700/50 flex items-center justify-center">
                        <X className="w-3 h-3 text-slate-500" />
                      </span>
                    )}
                    <span className={`text-sm ${feature.included ? 'text-slate-300' : 'text-slate-500'}`}>
                      {feature.text}
                    </span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Link
                to={plan.ctaLink}
                className={`block w-full text-center py-3 rounded-lg font-medium transition-all ${plan.ctaStyle}`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        {/* Feature Comparison Table */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-center mb-8">Feature Comparison</h2>

          <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left py-4 px-6 text-slate-400 font-medium">Feature</th>
                  <th className="text-center py-4 px-6 text-slate-400 font-medium">Free</th>
                  <th className="text-center py-4 px-6 text-amber-400 font-medium">Pro</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { feature: 'SVG Optimization', free: true, pro: true },
                  { feature: 'Metadata Removal', free: true, pro: true },
                  { feature: 'Coordinate Truncation', free: true, pro: true },
                  { feature: 'currentColor Conversion', free: true, pro: true },
                  { feature: 'ViewBox Editor', free: true, pro: true },
                  { feature: 'React Component Export', free: true, pro: true },
                  { feature: 'CSS Data URI Export', free: true, pro: true },
                  { feature: 'Single File Processing', free: true, pro: true },
                  { feature: 'Drag & Drop Upload', free: true, pro: true },
                  { feature: 'Batch Processing (100+ files)', free: false, pro: true },
                  { feature: 'Folder Upload', free: false, pro: true },
                  { feature: 'ZIP Download', free: false, pro: true },
                  { feature: 'Preset Profiles', free: false, pro: true },
                  { feature: 'Priority Processing', free: false, pro: true },
                  { feature: 'Priority Support', free: false, pro: true },
                ].map((row, i) => (
                  <tr key={i} className="border-b border-slate-800/50 last:border-0">
                    <td className="py-3 px-6 text-slate-300">{row.feature}</td>
                    <td className="py-3 px-6 text-center">
                      {row.free ? (
                        <Check className="w-4 h-4 text-emerald-400 inline-block" />
                      ) : (
                        <X className="w-4 h-4 text-slate-600 inline-block" />
                      )}
                    </td>
                    <td className="py-3 px-6 text-center">
                      {row.pro ? (
                        <Check className="w-4 h-4 text-emerald-400 inline-block" />
                      ) : (
                        <X className="w-4 h-4 text-slate-600 inline-block" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Trust Badges */}
        <div className="mt-12 pt-12 border-t border-slate-800">
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div className="p-4">
              <Shield className="w-8 h-8 text-emerald-400 mx-auto mb-3" />
              <h4 className="font-semibold mb-1">100% Client-Side</h4>
              <p className="text-sm text-slate-400">All processing happens in your browser. Your files never leave your device.</p>
            </div>
            <div className="p-4">
              <ClockIcon className="w-8 h-8 text-emerald-400 mx-auto mb-3" />
              <h4 className="font-semibold mb-1">Instant Results</h4>
              <p className="text-sm text-slate-400">No queues, no waiting. Optimize SVGs in milliseconds.</p>
            </div>
            <div className="p-4">
              <Download className="w-8 h-8 text-emerald-400 mx-auto mb-3" />
              <h4 className="font-semibold mb-1">No Account Required</h4>
              <p className="text-sm text-slate-400">Start optimizing immediately. No sign-up needed for free tier.</p>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <FAQSection page="pricing" />

        {/* Final CTA */}
        <div className="mt-12 text-center bg-gradient-to-r from-slate-800/50 to-slate-900/50 border border-slate-700 rounded-2xl p-8">
          <h3 className="text-2xl font-bold mb-3">Ready to optimize your SVGs?</h3>
          <p className="text-slate-400 mb-6 max-w-md mx-auto">
            Start with the free tier—no credit card needed. Upgrade later for bulk features.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-medium rounded-lg transition-colors"
          >
            <Zap className="w-4 h-4" />
            Start Optimizing Free
          </Link>
        </div>
      </div>
    </div>
  );
}
