import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface FAQSectionProps {
  page: 'workspace' | 'svg-to-react' | 'fix-viewbox' | 'pricing';
}

const faqData = {
  workspace: [
    {
      question: 'How does SVG metadata stripping work?',
      answer: 'When designers export SVGs from tools like Figma, Adobe Illustrator, or Sketch, the files often contain editor-specific metadata and namespace declarations. These include generator comments, proprietary tags like <adobe:ns:meta>, and unnecessary ID attributes. Our processor strips all of these using DOM-based parsing to safely clean your SVGs to pure, minimal code—reducing file sizes by up to 60%.',
    },
    {
      question: 'Why convert hardcoded colors to currentColor?',
      answer: 'The CSS keyword "currentColor" allows SVGs to dynamically inherit the text color of their parent element. This is essential for modern component libraries like Tailwind CSS. Instead of hardcoding `fill="#3b82f6"`, converting to `fill="currentColor"` means your icon automatically adapts when you apply `text-blue-500` or `text-red-400` classes to the parent, saving you from maintaining multiple color variants.',
    },
    {
      question: 'How does coordinate truncation reduce build sizes?',
      answer: 'Design tools often export SVG path coordinates with excessive precision (e.g., `d="M12.3456789 14.5678..."`). Each unnecessary decimal adds bytes to your bundle. By rounding these floats to 2-3 decimals, you lose imperceptible precision (fractions of a pixel) while shaving ~15-25% off path definition sizes. On large icon libraries, this can reduce your compiled JS bundle by tens of kilobytes.',
    },
    {
      question: 'Is it safe to remove width and height from SVGs?',
      answer: 'Yes—provided your SVG has a valid viewBox attribute. The viewBox defines the internal coordinate system and aspect ratio. Removing explicit width/height properties allows the SVG to scale responsively within any container, controlled by CSS. This is the modern best practice for icon libraries embedded in web apps.',
    },
  ],
  'svg-to-react': [
    {
      question: 'How does SVG to React conversion work?',
      answer: 'Our converter parses your SVG source and transforms it into a valid React JSX component. It automatically converts kebab-case HTML attributes to camelCase React props (e.g., `stroke-width` becomes `strokeWidth`). The output is wrapped in a functional component that accepts standard `React.SVGProps<SVGSVGElement>`, making it fully typed and prop-compatible with React applications.',
    },
    {
      question: 'Why convert SVGs to React components?',
      answer: 'SVG files imported directly into React apps lose type safety and can\'t receive dynamic props. Converting to React components lets you: pass className for styling, change fills dynamically, use currentColor theming, animate parts with Framer Motion, and compose within larger component trees. It\'s the modern approach for production icon systems.',
    },
    {
      question: 'Will the generated component work with TypeScript?',
      answer: 'Yes—all generated components use TypeScript types. The component signature is `function Icon(props: React.SVGProps<SVGSVGElement>)` which provides full autocomplete and type-checking for all standard SVG attributes plus common React props like className, style, and event handlers.',
    },
  ],
  'fix-viewbox': [
    {
      question: 'What is viewBox in SVG and why does it matter?',
      answer: 'The viewBox attribute defines the coordinate system within an SVG: `viewBox="min-x min-y width height"`. It determines which portion of the canvas is visible. When viewBox is incorrect—often from manual exports or crop operations—icons appear clipped, off-center, or with unwanted whitespace. This tool lets you visually adjust the viewBox to fix those issues.',
    },
    {
      question: 'Why do exported icons show cropped or missing content?',
      answer: 'Design tools sometimes set viewBox incorrectly. For example, if your icon has content at coordinates `x:-5` but the viewBox starts at `min-x:0`, the left portion disappears. Similarly, if objects fall outside the defined bounds, they won\'t render. The ViewBox Repair Station shows you exactly where content lies and lets you expand or shift the viewBox visually.',
    },
    {
      question: 'How do I fix an icon with too much whitespace?',
      answer: 'Icons exported from design tools often include padding that wasn\'t intended. Use the ViewBox sliders to shrink the viewBox dimensions or adjust min-x/min-y to tighter bounds around your actual content. The real-time preview shows you exactly how the final icon will render.',
    },
  ],
  'pricing': [
    {
      question: 'What\'s included in the free tier?',
      answer: 'The free tier includes all SVG optimization features: metadata stripping, coordinate shaving, color conversion, viewBox editing, and single file downloads. You can optimize unlimited SVGs one at a time. The free tier is perfect for individual developers and small projects.',
    },
    {
      question: 'When should I upgrade to Pro?',
      answer: 'Pro Developer ($9/mo) is ideal for teams, agencies, and power users who need to process icon libraries in bulk. Features include: folder uploads, batch processing of 100+ files, ZIP download of all optimized files, preset profiles, and priority processing. If you manage design systems or frequently update icon sets, Pro saves significant time.',
    },
    {
      question: 'Is my SVG data secure?',
      answer: 'All SVG processing happens entirely in your browser using the Web DOMParser API. Your files never leave your device—there is no server-side processing or storage. Even the Pro tier\'s batch features use client-side JavaScript streaming; only metadata for download counts is transmitted. Your source files remain fully private.',
    },
  ],
};

export default function FAQSection({ page }: FAQSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = faqData[page] || faqData.workspace;

  return (
    <section className="mt-12 pt-8 border-t border-slate-800">
      <h2 className="text-xl font-bold mb-6 text-center">
        Frequently Asked Questions
      </h2>

      <div className="max-w-3xl mx-auto space-y-3">
        {faqs.map((faq, index) => (
          <div
            key={index}
            className="bg-slate-900/50 border border-slate-800 rounded-lg overflow-hidden"
          >
            <button
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
              className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-800/30 transition-colors"
            >
              <span className="font-medium text-slate-200">{faq.question}</span>
              {openIndex === index ? (
                <ChevronUp className="w-5 h-5 text-slate-400 flex-shrink-0" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-400 flex-shrink-0" />
              )}
            </button>
            {openIndex === index && (
              <div className="px-4 pb-4 text-slate-400 text-sm leading-relaxed">
                {faq.answer}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
