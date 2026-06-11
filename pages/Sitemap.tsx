import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { Sparkles, Zap, Crown, Download, Code, Shield, ArrowRight } from 'lucide-react';

function ReactIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 10.311C13.04 10.311 13.882 11.153 13.882 12.193C13.882 13.233 13.04 14.075 12 14.075C10.96 14.075 10.118 13.233 10.118 12.193C10.118 11.153 10.96 10.311 12 10.311Z" />
    </svg>
  );
}

function ViewBoxIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <rect x="2" y="2" width="20" height="20" rx="2" stroke="currentColor" strokeWidth="2" />
      <line x1="10" y1="2" x2="10" y2="22" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
      <line x1="14" y1="2" x2="14" y2="22" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
      <line x1="2" y1="10" x2="22" y2="10" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
      <line x1="2" y1="14" x2="22" y2="14" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
    </svg>
  );
}

function MinifyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path d="M4 6H20M4 12H16M4 18H12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M17 14L20 17L17 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Sitemap data structure
const sitemapSections = [
  {
    title: 'Core Tools',
    description: 'Primary SVG processing and optimization utilities',
    links: [
      {
        to: '/',
        title: 'SVG Optimization Workspace',
        description: 'Full-featured SVG optimizer with metadata stripping, coordinate truncation, viewBox editing, and multi-format export.',
        icon: Sparkles,
        keywords: ['optimize svg', 'minify svg', 'svg optimizer']
      },
      {
        to: '/tools/svg-to-react',
        title: 'SVG to React Converter',
        description: 'Convert SVG files to production-ready React TypeScript components with automatic attribute conversion and currentColor theming.',
        icon: ReactIcon,
        keywords: ['svg to react', 'svg to component', 'react icon generator']
      },
      {
        to: '/tools/fix-svg-viewbox',
        title: 'SVG ViewBox Repair Tool',
        description: 'Visual tool to fix cropped, clipped, or off-center SVG icons by adjusting viewBox bounds with real-time preview.',
        icon: ViewBoxIcon,
        keywords: ['fix svg viewBox', 'viewBox repair', 'cropped svg fix']
      },
    ],
  },
  {
    title: 'Resources',
    description: 'Platform information and documentation',
    links: [
      {
        to: '/pricing',
        title: 'Pricing Plans',
        description: 'Compare Free and Pro Developer plans. Free tier includes all core features; Pro adds bulk processing for teams.',
        icon: Crown,
        keywords: ['svg optimizer pricing', 'bulk svg processing']
      },
    ],
  },
];

const featureHighlights = [
  {
    title: 'Remove Figma Metadata',
    description: 'Strip editor-specific namespaces, generator comments, and bloat tags from SVG exports.',
    icon: MinifyIcon,
    link: '/',
  },
  {
    title: 'Coordinate Truncation',
    description: 'Reduce floating-point precision in path coordinates to shrink file sizes by 15-25%.',
    icon: Zap,
    link: '/',
  },
  {
    title: 'React Component Export',
    description: 'Generate typed React components with automatic kebab-to-camelCase attribute conversion.',
    icon: Code,
    link: '/tools/svg-to-react',
  },
  {
    title: 'ViewBox Visual Editor',
    description: 'Interactive sliders to fix cropped or misaligned icons with instant preview.',
    icon: ViewBoxIcon,
    link: '/tools/fix-svg-viewbox',
  },
  {
    title: 'currentColor Conversion',
    description: 'Convert hardcoded colors to currentColor for Tailwind CSS theming support.',
    icon: Sparkles,
    link: '/',
  },
  {
    title: '100% Client-Side',
    description: 'All processing happens in your browser. Files never leave your device.',
    icon: Shield,
    link: '/',
  },
];

const popularKeywords = [
  { term: 'optimize svg', link: '/' },
  { term: 'minify svg', link: '/' },
  { term: 'svg to react', link: '/tools/svg-to-react' },
  { term: 'remove figma metadata', link: '/' },
  { term: 'fix cropped svg', link: '/tools/fix-svg-viewbox' },
  { term: 'svg viewBox tool', link: '/tools/fix-svg-viewbox' },
  { term: 'svg to jsx', link: '/tools/svg-to-react' },
  { term: 'svg optimizer free', link: '/' },
  { term: 'reduce svg size', link: '/' },
  { term: 'svg coordinate truncation', link: '/' },
];

export default function Sitemap() {
  return (
    <div className="min-h-screen">
      <SEOHead
        title="Sitemap - MinifySVG Tools Directory"
        description="Complete directory of SVG optimization tools at minifysvg.com. Browse all SVG utilities including optimizer, React converter, and viewBox repair tool."
        keywords="svg tools directory, svg optimizer sitemap, svg utilities list"
      />

      <div className="max-w-5xl mx-auto px-4 py-12 lg:px-6 lg:py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl lg:text-4xl font-bold mb-4">
            Tools <span className="text-emerald-400">Directory</span>
          </h1>
          <p className="text-slate-400 max-w-xl mx-auto">
            Complete list of MinifySVG utilities and optimization tools. All tools are free to use, client-side, and require no sign-up.
          </p>
        </div>

        {/* Sitemap Sections */}
        {sitemapSections.map((section) => (
          <section key={section.title} className="mb-10">
            <h2 className="text-xl font-bold mb-2">{section.title}</h2>
            <p className="text-slate-500 text-sm mb-4">{section.description}</p>

            <div className="grid md:grid-cols-2 gap-4">
              {section.links.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="group bg-slate-900/50 border border-slate-800 rounded-xl p-5 hover:border-emerald-500/50 hover:bg-slate-900/70 transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-emerald-500/10 transition-colors">
                      <link.icon className="w-6 h-6 text-emerald-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold mb-1 group-hover:text-emerald-400 transition-colors">
                        {link.title}
                      </h3>
                      <p className="text-sm text-slate-400 line-clamp-2">
                        {link.description}
                      </p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {link.keywords.map((kw) => (
                          <span
                            key={kw}
                            className="text-xs px-2 py-0.5 bg-slate-800 text-slate-500 rounded"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}

        {/* Feature Highlights */}
        <section className="mt-12 pt-10 border-t border-slate-800">
          <h2 className="text-xl font-bold mb-6">Feature Highlights</h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featureHighlights.map((feature) => (
              <Link
                key={feature.title}
                to={feature.link}
                className="group bg-slate-900/30 border border-slate-800 rounded-lg p-4 hover:border-slate-700 transition-colors"
              >
                <feature.icon className="w-5 h-5 text-emerald-400 mb-2" />
                <h3 className="font-medium text-sm mb-1 group-hover:text-emerald-400 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-xs text-slate-500">{feature.description}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Popular Keywords */}
        <section className="mt-12 pt-10 border-t border-slate-800">
          <h2 className="text-xl font-bold mb-4">Popular Keywords</h2>
          <p className="text-slate-500 text-sm mb-6">
            High-intent search terms for SVG optimization tools
          </p>

          <div className="flex flex-wrap gap-2">
            {popularKeywords.map((kw) => (
              <Link
                key={kw.term}
                to={kw.link}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm text-slate-300 hover:text-emerald-400 transition-colors"
              >
                {kw.term}
              </Link>
            ))}
          </div>
        </section>

        {/* Info Card for SEO */}
        <div className="mt-12 bg-slate-900/50 border border-slate-800 rounded-xl p-6">
          <h3 className="font-semibold mb-3">About MinifySVG</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            MinifySVG is a free online SVG optimization platform for developers at minifysvg.com. Our tools strip unnecessary metadata from SVG exports (removing Figma, Adobe Illustrator, and Sketch bloat), truncate decimal coordinates to minify file sizes, convert hardcoded colors to currentColor for CSS theming, and generate production-ready React components. All processing runs 100% client-side in your browser—your files never leave your device. No account required for core features.
          </p>

          <div className="grid sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-slate-800">
            <div>
              <h4 className="font-medium text-sm mb-2">Primary Tools</h4>
              <ul className="space-y-1 text-sm text-slate-400">
                <li>
                  <Link to="/" className="hover:text-emerald-400 transition-colors">
                    SVG Optimizer and Workspace
                  </Link>
                </li>
                <li>
                  <Link to="/tools/svg-to-react" className="hover:text-emerald-400 transition-colors">
                    SVG to React Component Converter
                  </Link>
                </li>
                <li>
                  <Link to="/tools/fix-svg-viewbox" className="hover:text-emerald-400 transition-colors">
                    SVG ViewBox Repair Tool
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-sm mb-2">Key Features</h4>
              <ul className="space-y-1 text-sm text-slate-400">
                <li>Remove editor metadata and comments</li>
                <li>Truncate floating-point coordinates</li>
                <li>Convert colors to currentColor</li>
                <li>Fix cropped and off-center viewBox issues</li>
                <li>Export React JSX and CSS Data URI</li>
              </ul>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-slate-600 mt-8">
          This sitemap is optimized for programmatic indexing and SEO at minifysvg.com.
        </p>
      </div>
    </div>
  );
}
