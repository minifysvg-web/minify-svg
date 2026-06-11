import { useState, useCallback, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { Copy, Download, Trash2, CheckCircle, AlertCircle, Code, Sparkles, ArrowRight } from 'lucide-react';
import { processSvg, svgToReactComponent, formatFileSize, ProcessingOptions } from '../utils/svgProcessor';
import FAQSection from '../components/FAQSection';

function DropZoneIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="2" strokeDasharray="4 2" />
      <path d="M12 8V16M8 12H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ReactIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 10.311C13.04 10.311 13.882 11.153 13.882 12.193C13.882 13.233 13.04 14.075 12 14.075C10.96 14.075 10.118 13.233 10.118 12.193C10.118 11.153 10.96 10.311 12 10.311ZM6.727 17.411C6.403 17.224 6.292 16.812 6.48 16.488C6.667 16.164 7.078 16.053 7.402 16.241L7.405 16.243C7.726 16.43 7.839 16.844 7.652 17.168C7.464 17.492 7.051 17.603 6.727 17.411ZM17.597 16.241C17.921 16.053 18.332 16.164 18.52 16.488C18.707 16.812 18.596 17.224 18.272 17.411C17.948 17.603 17.535 17.492 17.348 17.168C17.16 16.844 17.274 16.43 17.595 16.243L17.597 16.241ZM4.5 12.193C4.5 11.827 4.797 11.53 5.163 11.53C5.529 11.53 5.826 11.827 5.826 12.193C5.826 12.559 5.529 12.856 5.163 12.856C4.797 12.856 4.5 12.559 4.5 12.193ZM18.837 11.53C19.203 11.53 19.5 11.827 19.5 12.193C19.5 12.559 19.203 12.856 18.837 12.856C18.471 12.856 18.174 12.559 18.174 12.193C18.174 11.827 18.471 11.53 18.837 11.53Z" />
    </svg>
  );
}

export default function SvgToReact() {
  const [svgInput, setSvgInput] = useState('');
  const [fileName, setFileName] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [componentName, setComponentName] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [result, setResult] = useState<{
    optimized: string;
    reactCode: string;
    originalSize: number;
    optimizedSize: number;
    savings: number;
    savingsPercent: number;
    error?: string;
  } | null>(null);

  const options: ProcessingOptions = {
    removeMetadata: true,
    removeComments: true,
    removeEditorTags: true,
    removeDimensions: true,
    removeEmptyGroups: true,
    removeUnusedAttributes: true,
    convertToCurrentColor: true,
    decimalPrecision: 2,
  };

  useEffect(() => {
    if (svgInput.trim()) {
      const nameMatch = fileName.match(/^(\w+)/);
      const suggestedName = nameMatch
        ? nameMatch[1].charAt(0).toUpperCase() + nameMatch[1].slice(1) + 'Icon'
        : 'IconComponent';
      setComponentName(suggestedName.replace(/[^a-zA-Z0-9]/g, ''));
    }
  }, [fileName]);

  useEffect(() => {
    if (svgInput.trim()) {
      const processed = processSvg(svgInput, options);
      const reactResult = svgToReactComponent(processed.svg, componentName || 'Icon');

      setResult({
        optimized: processed.svg,
        reactCode: reactResult.code,
        originalSize: processed.originalSize,
        optimizedSize: processed.optimizedSize,
        savings: processed.savings,
        savingsPercent: processed.savingsPercent,
        error: processed.error || reactResult.error,
      });
    } else {
      setResult(null);
    }
  }, [svgInput, componentName]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);

    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.svg')) {
      file.text().then(text => {
        setSvgInput(text);
        setFileName(file.name);
      });
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      file.text().then(text => {
        setSvgInput(text);
        setFileName(file.name);
      });
    }
  };

  const handleCopy = async () => {
    if (!result?.reactCode) return;
    try {
      await navigator.clipboard.writeText(result.reactCode);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = result.reactCode;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }
  };

  const handleDownload = () => {
    if (!result?.reactCode) return;
    const blob = new Blob([result.reactCode], { type: 'text/typescript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${componentName || 'Icon'}.tsx`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    setSvgInput('');
    setFileName('');
    setResult(null);
    setComponentName('');
  };

  return (
    <div className="min-h-screen">
      <SEOHead
        title="SVG to React Component Converter"
        description="Convert SVG files to React JSX components instantly. Automatic attribute conversion, TypeScript support, and optimized output. Free online SVG to React converter tool."
        keywords="svg to react, svg to jsx, svg to component, convert svg to react, react icon component, svg component generator"
      />

      <div className="max-w-6xl mx-auto px-4 py-8 lg:px-6 lg:py-12">
        {/* Hero Section */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center gap-2 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center">
              <ReactIcon className="w-6 h-6 text-white" />
            </div>
            <Code className="w-6 h-6 text-slate-400" />
            <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-6 h-6 text-orange-400" fill="currentColor">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
          </div>

          <h1 className="text-3xl lg:text-4xl font-bold mb-3">
            SVG to React <span className="text-cyan-400">Converter</span>
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Transform SVG files into production-ready React TypeScript components. Automatic attribute conversion, currentColor theming, and optimization included.
          </p>
        </div>

        {/* Main Converter Interface */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Input Panel */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-cyan-400" />
                Input SVG
              </h2>
              {svgInput && (
                <button
                  onClick={handleClear}
                  className="p-1.5 rounded-md text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Drop Zone */}
            <div
              className={`relative rounded-lg border-2 border-dashed transition-all cursor-pointer mb-4 ${
                dragOver
                  ? 'border-cyan-400 bg-cyan-400/10'
                  : 'border-slate-700 hover:border-slate-600 bg-slate-900/50'
              }`}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".svg"
                className="hidden"
                onChange={handleFileSelect}
              />
              <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
                <DropZoneIcon className="w-12 h-12 text-slate-600 mb-3" />
                <p className="text-sm text-slate-400">
                  Drop <span className="text-cyan-400">.svg</span> file or click to browse
                </p>
              </div>
            </div>

            {/* Or Separator */}
            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 border-t border-slate-700" />
              <span className="text-xs text-slate-500">or paste SVG code</span>
              <div className="flex-1 border-t border-slate-700" />
            </div>

            {/* Code Editor */}
            <div className="relative">
              <div className="absolute left-0 top-0 w-10 bg-slate-900 rounded-l-lg border-y border-l border-slate-800 select-none">
                <div className="p-3 space-y-0 text-slate-600 font-mono text-xs">
                  {Array.from({ length: Math.min(20, (svgInput.match(/\n/g) || []).length + 1) }, (_, i) => (
                    <div key={i} className="leading-5">{i + 1}</div>
                  ))}
                </div>
              </div>
              <textarea
                value={svgInput}
                onChange={(e) => setSvgInput(e.target.value)}
                placeholder="<svg xmlns='...'>...</svg>"
                className="h-48 w-full pl-14 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-lg resize-none font-mono text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 text-slate-300 placeholder:text-slate-600"
                spellCheck={false}
              />
            </div>

            {fileName && (
              <p className="text-sm text-slate-500 mt-2">Source: {fileName}</p>
            )}
          </div>

          {/* Output Panel */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">React Component</h2>
              {result && !result.error && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">
                    {result.savings < 0 ? '+' : '-'}{Math.abs(result.savingsPercent)}% size
                  </span>
                </div>
              )}
            </div>

            {result && !result.error ? (
              <>
                {/* Component Name Input */}
                <div className="mb-4">
                  <label className="text-sm text-slate-400 mb-1 block">Component Name</label>
                  <input
                    type="text"
                    value={componentName}
                    onChange={(e) => setComponentName(e.target.value.replace(/[^a-zA-Z0-9]/g, ''))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400/50"
                    placeholder="Icon"
                  />
                </div>

                {/* Code Output */}
                <div className="relative bg-slate-800 rounded-lg overflow-hidden">
                  <div className="absolute top-0 left-0 right-0 h-8 bg-slate-700/50 flex items-center px-3 justify-between">
                    <span className="text-xs text-slate-400">{componentName}.tsx</span>
                    <div className="flex items-center gap-1">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
                      <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
                      <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
                    </div>
                  </div>
                  <pre className="pt-10 pb-4 px-4 text-sm font-mono text-slate-300 overflow-auto max-h-80">
                    <code>{result.reactCode}</code>
                  </pre>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-3 mt-4">
                  <div className="bg-slate-800/50 rounded-lg p-3 text-center">
                    <p className="text-xs text-slate-500 mb-1">Original</p>
                    <p className="font-semibold text-sm">{formatFileSize(result.originalSize)}</p>
                  </div>
                  <div className="bg-slate-800/50 rounded-lg p-3 text-center">
                    <p className="text-xs text-slate-500 mb-1">Output</p>
                    <p className="font-semibold text-sm">{formatFileSize(result.optimizedSize)}</p>
                  </div>
                  <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-lg p-3 text-center">
                    <p className="text-xs text-cyan-400 mb-1">Saved</p>
                    <p className="font-semibold text-sm text-cyan-400">{result.savings < 0 ? '-' : '+'}{Math.abs(result.savingsPercent).toFixed(1)}%</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={handleCopy}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm font-medium transition-colors"
                  >
                    {copySuccess ? <CheckCircle className="w-4 h-4 text-cyan-400" /> : <Copy className="w-4 h-4" />}
                    {copySuccess ? 'Copied!' : 'Copy Code'}
                  </button>
                  <button
                    onClick={handleDownload}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-cyan-950 rounded-lg text-sm font-medium transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Download .tsx
                  </button>
                </div>
              </>
            ) : result?.error ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <AlertCircle className="w-12 h-12 text-red-400 mb-3" />
                <p className="text-red-400 font-medium">Invalid SVG</p>
                <p className="text-slate-500 text-sm mt-1">{result.error}</p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center text-slate-600">
                <Code className="w-12 h-12 mb-3 opacity-50" />
                <p>Your React component will appear here</p>
                <p className="text-xs mt-1">Upload or paste an SVG to get started</p>
              </div>
            )}
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-4 mt-12">
          {[
            {
              title: 'Automatic Attribute Conversion',
              desc: 'Kebab-case SVG attributes transform to camelCase React props (stroke-width → strokeWidth)',
              icon: Code,
            },
            {
              title: 'currentColor Theming',
              desc: 'All fill and stroke colors convert to currentColor for dynamic CSS theming',
              icon: Sparkles,
            },
            {
              title: 'TypeScript Ready',
              desc: 'Output includes React.SVGProps types for full autocomplete support',
              icon: ReactIcon,
            },
          ].map((feature, i) => (
            <div key={i} className="bg-slate-900/50 border border-slate-800 rounded-lg p-5">
              <feature.icon className="w-6 h-6 text-cyan-400 mb-3" />
              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-slate-400">{feature.desc}</p>
            </div>
          ))}
        </div>

        {/* CTA Links */}
        <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 transition-colors"
          >
            Full Optimization Workspace
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/tools/fix-svg-viewbox"
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 transition-colors"
          >
            Fix ViewBox Issues
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <FAQSection page="svg-to-react" />
      </div>
    </div>
  );
}
