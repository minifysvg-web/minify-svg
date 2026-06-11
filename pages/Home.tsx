import { useState, useCallback, useRef, useEffect } from 'react';
import SEOHead from '../components/SEOHead';
import { Grid, ZoomIn, ZoomOut, Box, Copy, Download, Trash2, CheckCircle, AlertCircle, AlertTriangle, Sparkles, Code, Lock, Crown, X } from 'lucide-react';
import { processSvg, svgToReactComponent, svgToDataUri, formatFileSize, ProcessingOptions, ProcessingResult } from '../utils/svgProcessor';
import PremiumModal from '../components/PremiumModal';
import FAQSection from '../components/FAQSection';

const MAX_FREE_SIZE = 2 * 1024 * 1024;

function DropZoneIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="2" strokeDasharray="4 2" />
      <path d="M12 8V16M8 12H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function MinifyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 6H20M4 12H16M4 18H12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M17 14L20 17L17 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ViewBoxIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="2" width="20" height="20" rx="2" stroke="currentColor" strokeWidth="2" />
      <line x1="10" y1="2" x2="10" y2="22" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
      <line x1="14" y1="2" x2="14" y2="22" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
      <line x1="2" y1="10" x2="22" y2="10" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
      <line x1="2" y1="14" x2="22" y2="14" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
    </svg>
  );
}

export default function Home() {
  const [svgInput, setSvgInput] = useState('');
  const [fileName, setFileName] = useState('');
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [previewZoom, setPreviewZoom] = useState(100);
  const [showGrid, setShowGrid] = useState(false);
  const [showBoundingBox, setShowBoundingBox] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const [options, setOptions] = useState<ProcessingOptions>({
    removeMetadata: true,
    removeComments: true,
    removeEditorTags: true,
    removeDimensions: true,
    removeEmptyGroups: true,
    removeUnusedAttributes: true,
    convertToCurrentColor: false,
    decimalPrecision: 2,
  });

  const [viewBoxControls, setViewBoxControls] = useState({
    minX: 0,
    minY: 0,
    width: 24,
    height: 24,
  });

  const [activeExportTab, setActiveExportTab] = useState<'react' | 'css'>('react');
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isPremium, setIsPremium] = useState(false);

  // Process SVG when input or options change
  useEffect(() => {
    if (svgInput.trim()) {
      const processingOptions: ProcessingOptions = {
        ...options,
        viewBox: options.removeDimensions ? viewBoxControls : undefined,
      };
      const processed = processSvg(svgInput, processingOptions);
      setResult(processed);

      if (processed.viewBox) {
        setViewBoxControls(processed.viewBox);
      }

      if (processed.error) {
        setErrorMessage(processed.error);
        setSuccessMessage(null);
      } else {
        setErrorMessage(null);
      }
    } else {
      setResult(null);
      setErrorMessage(null);
      setSuccessMessage(null);
    }
  }, [svgInput, options, viewBoxControls]);

  // Handle file drop with size validation
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    setErrorMessage(null);
    setSuccessMessage(null);

    const files = Array.from(e.dataTransfer.files);

    if (files.length > 1) {
      setShowPremiumModal(true);
      return;
    }

    const file = files[0];
    if (file && file.name.endsWith('.svg')) {
      if (!isPremium && file.size > MAX_FREE_SIZE) {
        setErrorMessage(`File exceeds 2MB free limit (${formatFileSize(file.size)}). Upgrade to Pro for heavy vector processing.`);
        return;
      }

      file.text().then(text => {
        setSvgInput(text);
        setFileName(file.name);
        setSuccessMessage(`Loaded: ${file.name}`);
      });
    } else if (file) {
      setErrorMessage('Invalid file type. Please upload a valid SVG file.');
    }
  }, [isPremium]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    setErrorMessage(null);
    setSuccessMessage(null);

    if (files && files.length > 0) {
      if (files.length > 1) {
        setShowPremiumModal(true);
        return;
      }

      const file = files[0];
      if (!isPremium && file.size > MAX_FREE_SIZE) {
        setErrorMessage(`File exceeds 2MB free limit (${formatFileSize(file.size)}). Upgrade to Pro for heavy vector processing.`);
        return;
      }

      file.text().then(text => {
        setSvgInput(text);
        setFileName(file.name);
        setSuccessMessage(`Loaded: ${file.name}`);
      });
    }
  };

  const handleExport = () => {
    if (!result) return;

    const blob = new Blob([result.svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName || 'optimized.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }
  };

  const handleClear = () => {
    setSvgInput('');
    setFileName('');
    setResult(null);
    setPreviewZoom(100);
  };

  return (
    <div className="min-h-screen">
      <SEOHead
        title="Optimize SVG - Free Online SVG Minifier & Optimizer"
        description="Free SVG optimization tool. Strip Figma metadata, minify coordinates, convert colors to currentColor, and fix viewBox issues. Optimize SVG files for production."
        keywords="optimize svg, minify svg, svg optimizer, remove figma metadata, svg to react, fix cropped svg, reduce svg size"
      />

      <div className="max-w-[1800px] mx-auto p-4 lg:p-6">
        {/* Account Status Banner */}
        <div className="mb-4 flex justify-between items-center p-3 bg-slate-900/80 rounded-lg border border-slate-800">
          <div className="text-sm text-slate-400">
            Account Status: <span className={isPremium ? "text-amber-400 font-bold" : "text-emerald-400 font-medium"}>
              {isPremium ? "Pro" : "Free"}
            </span>
          </div>
          <button
            onClick={() => setIsPremium(!isPremium)}
            className="flex items-center gap-2 text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded text-slate-300 transition-colors"
          >
            <Crown className="w-3.5 h-3.5 text-amber-400" />
            Simulate {isPremium ? "Free" : "Pro"} Account
          </button>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-4 flex items-start gap-3 p-4 bg-red-950/40 border border-red-800/60 rounded-lg text-red-200 text-sm animate-fade-in">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="flex-1">{errorMessage}</div>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-red-400 hover:text-red-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Success Alert */}
        {successMessage && !errorMessage && (
          <div className="mb-4 flex items-start gap-3 p-4 bg-emerald-950/30 border border-emerald-800/40 rounded-lg text-emerald-200 text-sm animate-fade-in">
            <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="flex-1">{successMessage}</div>
            <button
              onClick={() => setSuccessMessage(null)}
              className="text-emerald-400 hover:text-emerald-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Hero Section */}
        <div className="text-center mb-8">
          <h1 className="text-3xl lg:text-4xl font-bold mb-3">
            SVG Optimization <span className="text-emerald-400">Workspace</span>
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Strip editor metadata, shave decimal coordinates, convert colors to currentColor, and export optimized SVGs ready for production.
          </p>
        </div>

        {/* Main Workspace Grid */}
        <div className="grid lg:grid-cols-[320px_1fr_320px] gap-4 lg:gap-6">
          {/* Left Panel - Input */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Input SVG</h2>
              {svgInput && (
                <button
                  onClick={handleClear}
                  className="p-1.5 rounded-md text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                  title="Clear"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Drop Zone */}
            <div
              className={`relative rounded-lg border-2 border-dashed transition-all cursor-pointer ${
                dragOver
                  ? 'border-emerald-400 bg-emerald-400/10'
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
                multiple
              />
              <div className="flex flex-col items-center justify-center py-6 px-4 text-center">
                <DropZoneIcon className="w-12 h-12 text-slate-600 mb-3" />
                <p className="text-sm text-slate-400">
                  Drop <span className="text-emerald-400">.svg</span> file here or click to browse
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Max {isPremium ? 'unlimited' : '2 MB'} for {isPremium ? 'Pro' : 'Free'} | Bulk upload requires Premium
                </p>
              </div>
              <div className="absolute top-2 right-2 block">
                <Lock className="w-4 h-4 text-slate-600" />
              </div>
            </div>

            {/* Code Editor with Line Numbers */}
            <div className="flex-1 min-h-[300px]">
              <div className="relative h-full font-mono text-sm">
                <div className="absolute left-0 top-0 w-10 bg-slate-900 rounded-l-lg border-y border-l border-slate-800 select-none">
                  <div className="p-3 space-y-0 text-slate-600">
                    {Array.from({ length: Math.min(25, (svgInput.match(/\n/g) || []).length + 1) }, (_, i) => (
                      <div key={i} className="leading-6">{i + 1}</div>
                    ))}
                  </div>
                </div>
                <textarea
                  value={svgInput}
                  onChange={(e) => setSvgInput(e.target.value)}
                  placeholder="Paste SVG XML here..."
                  className="h-full w-full pl-14 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-emerald-400/50 focus:border-emerald-400/50 text-slate-300 placeholder:text-slate-600"
                  spellCheck={false}
                />
              </div>
            </div>

            {fileName && (
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <FileCode className="w-4 h-4" />
                <span>{fileName}</span>
              </div>
            )}
          </div>

          {/* Center - Visual Preview Canvas */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Preview Canvas</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPreviewZoom(Math.max(25, previewZoom - 25))}
                  className="p-2 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition-colors"
                  disabled={previewZoom <= 25}
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-sm text-slate-400 w-12 text-center">{previewZoom}%</span>
                <button
                  onClick={() => setPreviewZoom(Math.min(800, previewZoom + 25))}
                  className="p-2 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition-colors"
                  disabled={previewZoom >= 800}
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <input
                  type="range"
                  min="25"
                  max="800"
                  value={previewZoom}
                  onChange={(e) => setPreviewZoom(Number(e.target.value))}
                  className="w-24 h-1.5 accent-emerald-400"
                />
              </div>
            </div>

            {/* Canvas Area */}
            <div className="flex-1 min-h-[400px] relative rounded-lg overflow-auto">
              {/* Checkerboard Background */}
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage: 'linear-gradient(45deg, #334155 25%, transparent 25%), linear-gradient(-45deg, #334155 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #334155 75%), linear-gradient(-45deg, transparent 75%, #334155 75%)',
                  backgroundSize: '20px 20px',
                  backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px'
                }}
              />

              {/* Coordinate Grid Overlay */}
              {showGrid && (
                <div className="absolute inset-0 pointer-events-none opacity-30">
                  <svg className="w-full h-full">
                    <defs>
                      <pattern id="smallGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#64748b" strokeWidth="0.5" />
                      </pattern>
                      <pattern id="grid" width="100" height="100" patternUnits="userSpaceOnUse">
                        <rect width="100" height="100" fill="url(#smallGrid)" />
                        <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#64748b" strokeWidth="1" />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid)" />
                    {/* Center axes */}
                    <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#f59e0b" strokeWidth="1" strokeDasharray="4 4" />
                    <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#f59e0b" strokeWidth="1" strokeDasharray="4 4" />
                  </svg>
                </div>
              )}

              {/* SVG Preview */}
              <div
                ref={previewRef}
                className="absolute inset-0 flex items-center justify-center p-4"
              >
                {result && !result.error ? (
                  <div className="relative">
                    <div
                      dangerouslySetInnerHTML={{ __html: result.svg }}
                      style={{
                        transform: `scale(${previewZoom / 100})`,
                        maxWidth: '100%',
                        maxHeight: '100%',
                      }}
                      className="transition-transform origin-center"
                    />
                    {showBoundingBox && result.viewBox && (
                      <div
                        className="absolute border-2 border-dashed border-emerald-400/50 pointer-events-none"
                        style={{
                          width: result.viewBox.width * (previewZoom / 100),
                          height: result.viewBox.height * (previewZoom / 100),
                          transform: `translate(${result.viewBox.minX * (previewZoom / 100)}px, ${result.viewBox.minY * (previewZoom / 100)}px)`,
                        }}
                      />
                    )}
                  </div>
                ) : svgInput ? (
                  <div className="flex flex-col items-center gap-2 text-red-400">
                    <AlertCircle className="w-8 h-8" />
                    <p className="text-sm">
                      {result?.error || 'Invalid SVG'}
                    </p>
                  </div>
                ) : (
                  <div className="text-slate-600 text-center">
                    <p>No SVG loaded</p>
                    <p className="text-xs mt-1">Upload or paste SVG to preview</p>
                  </div>
                )}
              </div>
            </div>

            {/* Canvas Controls */}
            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-slate-800">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showGrid}
                  onChange={(e) => setShowGrid(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-700 rounded-full peer peer-checked:bg-emerald-500 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4 relative" />
                <Grid className="w-4 h-4 text-slate-400" />
                <span className="text-sm text-slate-400">Grid</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showBoundingBox}
                  onChange={(e) => setShowBoundingBox(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-700 rounded-full peer peer-checked:bg-emerald-500 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4 relative" />
                <Box className="w-4 h-4 text-slate-400" />
                <span className="text-sm text-slate-400">Bounding Box</span>
              </label>
            </div>
          </div>

          {/* Right Panel - Control & Export */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 space-y-4">
            {/* Processing Stats */}
            {result && (
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-800/50 rounded-lg p-3">
                  <p className="text-xs text-slate-500 mb-1">Original</p>
                  <p className="text-lg font-semibold">{formatFileSize(result.originalSize)}</p>
                </div>
                <div className="bg-slate-800/50 rounded-lg p-3">
                  <p className="text-xs text-slate-500 mb-1">Optimized</p>
                  <p className="text-lg font-semibold">{formatFileSize(result.optimizedSize)}</p>
                </div>
                <div className={`col-span-2 rounded-lg p-3 ${
                  result.savings >= 0
                    ? 'bg-emerald-500/10 border border-emerald-500/30'
                    : 'bg-red-500/10 border border-red-500/30'
                }`}>
                  <p className={`text-xs mb-1 ${result.savings >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {result.savings >= 0 ? 'Savings' : 'Size Change'}
                  </p>
                  <p className={`text-2xl font-bold ${result.savings >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {result.savings >= 0 ? '-' : '+'}{Math.abs(result.savingsPercent).toFixed(2)}%
                  </p>
                  <p className="text-xs text-slate-400">
                    {result.savings >= 0
                      ? `${formatFileSize(result.savings)} removed`
                      : `${formatFileSize(Math.abs(result.savings))} added`
                    }
                  </p>
                </div>
              </div>
            )}

            {/* Optimization Toggles */}
            <div>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                Optimizations
              </h3>

              <div className="space-y-2">
                {[
                  { key: 'removeComments', label: 'Remove editor comments' },
                  { key: 'removeEditorTags', label: 'Remove Figma/Adobe namespaces' },
                  { key: 'removeDimensions', label: 'Strip width/height (responsive)' },
                  { key: 'removeEmptyGroups', label: 'Remove empty groups' },
                  { key: 'removeUnusedAttributes', label: 'Clean unused attributes' },
                  { key: 'convertToCurrentColor', label: 'Colors to currentColor' },
                ].map((opt) => (
                  <label key={opt.key} className="flex items-center justify-between p-2 rounded-md hover:bg-slate-800/50 cursor-pointer transition-colors">
                    <span className="text-sm text-slate-300">{opt.label}</span>
                    <input
                      type="checkbox"
                      checked={options[opt.key as keyof ProcessingOptions] as boolean}
                      onChange={(e) => setOptions({ ...options, [opt.key]: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-700 rounded-full peer peer-checked:bg-emerald-500 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4 relative" />
                  </label>
                ))}
              </div>
            </div>

            {/* Decimal Precision Slider */}
            <div>
              <label className="text-sm font-semibold mb-3 flex items-center gap-2">
                <MinifyIcon className="w-4 h-4 text-emerald-400" />
                Coordinate Precision: <span className="text-emerald-400">{options.decimalPrecision}</span>
              </label>
              <input
                type="range"
                min="0"
                max="5"
                value={options.decimalPrecision}
                onChange={(e) => setOptions({ ...options, decimalPrecision: Number(e.target.value) })}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-400"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>0 decimals</span>
                <span>Full precision</span>
              </div>
            </div>

            {/* ViewBox Editor */}
            {result?.viewBox && (
              <div>
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <ViewBoxIcon className="w-4 h-4 text-emerald-400" />
                  ViewBox Editor
                </h3>

                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: 'minX', label: 'min-X' },
                    { key: 'minY', label: 'min-Y' },
                    { key: 'width', label: 'Width' },
                    { key: 'height', label: 'Height' },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="text-xs text-slate-500 mb-1 block">{field.label}</label>
                      <input
                        type="number"
                        value={viewBoxControls[field.key as keyof typeof viewBoxControls]}
                        onChange={(e) => setViewBoxControls({ ...viewBoxControls, [field.key]: Number(e.target.value) })}
                        className="w-full px-2 py-1.5 text-sm bg-slate-800 border border-slate-700 rounded-md focus:outline-none focus:ring-1 focus:ring-emerald-400/50"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Export Section */}
            {result && !result.error && (
              <div className="pt-4 border-t border-slate-800">
                <div className="flex border-b border-slate-700 mb-3">
                  <button
                    onClick={() => setActiveExportTab('react')}
                    className={`flex-1 px-3 py-2 text-sm font-medium transition-colors ${
                      activeExportTab === 'react'
                        ? 'text-emerald-400 border-b-2 border-emerald-400'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    React JSX
                  </button>
                  <button
                    onClick={() => setActiveExportTab('css')}
                    className={`flex-1 px-3 py-2 text-sm font-medium transition-colors ${
                      activeExportTab === 'css'
                        ? 'text-emerald-400 border-b-2 border-emerald-400'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    CSS Data URI
                  </button>
                </div>

                {activeExportTab === 'react' ? (
                  <div className="space-y-2">
                    <Code className="w-4 h-4 text-slate-600 mb-2" />
                    <div className="bg-slate-800 rounded-lg p-3 max-h-40 overflow-auto">
                      <pre className="text-xs text-slate-300 font-mono whitespace-pre-wrap">
                        {svgToReactComponent(result.svg, 'Icon').code.slice(0, 500)}
                        ...
                      </pre>
                    </div>
                    <button
                      onClick={() => handleCopy(svgToReactComponent(result.svg, 'Icon').code)}
                      className="flex items-center justify-center gap-2 w-full px-3 py-2 bg-slate-700 hover:bg-slate-600 rounded-md text-sm transition-colors"
                    >
                      {copySuccess ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      {copySuccess ? 'Copied!' : 'Copy Component'}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <pre className="bg-slate-800 rounded-lg p-3 max-h-24 overflow-auto text-xs text-slate-300 font-mono whitespace-pre-wrap">
                      {svgToDataUri(result.svg).css.slice(0, 200)}
                      ...
                    </pre>
                    <button
                      onClick={() => handleCopy(svgToDataUri(result.svg).css)}
                      className="flex items-center justify-center gap-2 w-full px-3 py-2 bg-slate-700 hover:bg-slate-600 rounded-md text-sm transition-colors"
                    >
                      {copySuccess ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      {copySuccess ? 'Copied!' : 'Copy CSS'}
                    </button>
                  </div>
                )}

                <button
                  onClick={handleExport}
                  className="flex items-center justify-center gap-2 w-full mt-3 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-medium rounded-md transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download Optimized SVG
                </button>
              </div>
            )}
          </div>
        </div>

        {/* FAQ Section */}
        <FAQSection page="workspace" />
      </div>

      {/* Premium Modal */}
      {showPremiumModal && (
        <PremiumModal onClose={() => setShowPremiumModal(false)} />
      )}
    </div>
  );
}

function FileCode({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 18V12L10 15H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
