import { useState, useCallback, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { ZoomIn, ZoomOut, Box, Copy, Download, Trash2, CheckCircle, AlertCircle, Grid, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { processSvg, formatFileSize, ProcessingResult } from '../utils/svgProcessor';
import FAQSection from '../components/FAQSection';

function DropZoneIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="2" strokeDasharray="4 2" />
      <path d="M12 8V16M8 12H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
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

export default function FixViewBox() {
  const [svgInput, setSvgInput] = useState('');
  const [fileName, setFileName] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [previewZoom, setPreviewZoom] = useState(100);
  const [showGrid, setShowGrid] = useState(true);
  const [showOriginal, setShowOriginal] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [viewBox, setViewBox] = useState({
    minX: 0,
    minY: 0,
    width: 24,
    height: 24,
  });

  const [originalViewBox, setOriginalViewBox] = useState<{
    minX: number;
    minY: number;
    width: number;
    height: number;
  } | null>(null);

  const [result, setResult] = useState<ProcessingResult | null>(null);

  // Parse viewBox from SVG without optimization
  useEffect(() => {
    if (svgInput.trim()) {
      // Parse the viewBox from raw SVG
      const parser = new DOMParser();
      try {
        const doc = parser.parseFromString(svgInput, 'image/svg+xml');
        const svg = doc.querySelector('svg');
        if (svg) {
          const vbAttr = svg.getAttribute('viewBox');
          if (vbAttr) {
            const parts = vbAttr.split(/[\s,]+/).map(Number).filter(n => !isNaN(n));
            if (parts.length === 4) {
              setViewBox({
                minX: parts[0],
                minY: parts[1],
                width: parts[2],
                height: parts[3],
              });
              setOriginalViewBox({
                minX: parts[0],
                minY: parts[1],
                width: parts[2],
                height: parts[3],
              });
            }
          } else {
            // Try to infer from width/height
            const width = parseFloat(svg.getAttribute('width') || '24');
            const height = parseFloat(svg.getAttribute('height') || '24');
            setViewBox({ minX: 0, minY: 0, width, height });
            setOriginalViewBox({ minX: 0, minY: 0, width, height });
          }
        }
      } catch {
        // Silently fail
      }
    }
  }, [svgInput]);

  // Process SVG with updated viewBox
  useEffect(() => {
    if (svgInput.trim()) {
      const processed = processSvg(svgInput, {
        removeMetadata: false,
        removeComments: false,
        removeEditorTags: false,
        removeDimensions: false,
        removeEmptyGroups: false,
        removeUnusedAttributes: false,
        convertToCurrentColor: false,
        decimalPrecision: 10,
        viewBox,
      });
      setResult(processed);
    } else {
      setResult(null);
    }
  }, [svgInput, viewBox]);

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
    if (!result?.svg) return;
    try {
      await navigator.clipboard.writeText(result.svg);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = result.svg;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }
  };

  const handleDownload = () => {
    if (!result?.svg) return;
    const blob = new Blob([result.svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName.replace('.svg', '-fixed.svg') || 'fixed.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    setSvgInput('');
    setFileName('');
    setResult(null);
  };

  const updateViewBox = (key: string, value: number) => {
    setViewBox(prev => ({ ...prev, [key]: value }));
  };

  const resetViewBox = () => {
    setViewBox(originalViewBox || { minX: 0, minY: 0, width: 24, height: 24 });
  };

  const autoFit = () => {
    // Try to detect the actual content bounds
    if (svgInput.trim()) {
      const parser = new DOMParser();
      try {
        const doc = parser.parseFromString(svgInput, 'image/svg+xml');
        const svg = doc.querySelector('svg');
        if (svg) {
          const paths = svg.querySelectorAll('path, rect, circle, ellipse, line, polygon, polyline');
          let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

          paths.forEach(el => {
            const bbox = el.getBoundingClientRect?.() || null;
            // Approximate with element attributes
            if (!bbox) {
              const cx = parseFloat(el.getAttribute('x') || el.getAttribute('cx') || '0');
              const cy = parseFloat(el.getAttribute('y') || el.getAttribute('cy') || '0');
              const w = parseFloat(el.getAttribute('width') || el.getAttribute('r') || '0') * 2;
              const h = parseFloat(el.getAttribute('height') || el.getAttribute('r') || '0') * 2;

              minX = Math.min(minX, cx);
              minY = Math.min(minY, cy);
              maxX = Math.max(maxX, cx + w);
              maxY = Math.max(maxY, cy + h);
            }
          });

          if (minX !== Infinity) {
            const padding = 2;
            setViewBox({
              minX: minX - padding,
              minY: minY - padding,
              width: (maxX - minX) + padding * 2,
              height: (maxY - minY) + padding * 2,
            });
          }
        }
      } catch {
        // Ignore
      }
    }
  };

  return (
    <div className="min-h-screen">
      <SEOHead
        title="SVG ViewBox Repair Tool - Fix Cropped & Off-Center Icons"
        description="Fix SVG viewBox issues visually. Repair clipped, cropped, or misaligned SVG icons with interactive sliders. Instantly adjust min-X, min-Y, width, and height bounds."
        keywords="fix svg viewBox, viewBox repair, cropped svg fix, svg viewBox tool, off-center svg, svg bounds editor, fix clipped svg"
      />

      <div className="max-w-6xl mx-auto px-4 py-8 lg:px-6 lg:py-12">
        {/* Hero */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-orange-400 to-amber-500 rounded-xl mb-4">
            <ViewBoxIcon className="w-8 h-8 text-white" />
          </div>

          <h1 className="text-3xl lg:text-4xl font-bold mb-3">
            SVG ViewBox <span className="text-orange-400">Repair Station</span>
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Visually fix cropped, clipped, or off-center SVG icons. Adjust the viewBox bounds in real-time with interactive sliders and instant preview.
          </p>
        </div>

        {/* Main Interface */}
        <div className="grid lg:grid-cols-[1fr_320px] gap-6">
          {/* Preview Area */}
          <div className="space-y-4">
            {/* Canvas */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Visual Preview</h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPreviewZoom(Math.max(25, previewZoom - 25))}
                    className="p-1.5 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                    disabled={previewZoom <= 25}
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="text-sm text-slate-400 w-12 text-center">{previewZoom}%</span>
                  <button
                    onClick={() => setPreviewZoom(Math.min(400, previewZoom + 25))}
                    className="p-1.5 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                    disabled={previewZoom >= 400}
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <div className="w-px h-5 bg-slate-700 mx-1" />
                  <button
                    onClick={() => setShowGrid(!showGrid)}
                    className={`p-1.5 rounded-md transition-colors ${showGrid ? 'text-orange-400 bg-orange-400/10' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    <Grid className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="relative min-h-[400px] rounded-lg overflow-hidden bg-slate-950">
                {/* Checkerboard */}
                <div
                  className="absolute inset-0 opacity-30"
                  style={{
                    backgroundImage: `linear-gradient(45deg, #1e293b 25%, transparent 25%), linear-gradient(-45deg, #1e293b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1e293b 75%), linear-gradient(-45deg, transparent 75%, #1e293b 75%)`,
                    backgroundSize: '20px 20px',
                    backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px'
                  }}
                />

                {/* Grid Overlay */}
                {showGrid && (
                  <div className="absolute inset-0 pointer-events-none opacity-20">
                    <svg className="w-full h-full">
                      <defs>
                        <pattern id="vboxGrid" width="50" height="50" patternUnits="userSpaceOnUse">
                          <rect width="50" height="50" fill="none" />
                          <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#64748b" strokeWidth="0.5" />
                        </pattern>
                      </defs>
                      <rect width="100%" height="100%" fill="url(#vboxGrid)" />
                      <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#f97316" strokeWidth="1" strokeDasharray="6 4" />
                      <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#f97316" strokeWidth="1" strokeDasharray="6 4" />
                    </svg>
                  </div>
                )}

                {/* Preview Content */}
                <div className="absolute inset-0 flex items-center justify-center">
                  {result && !result.error ? (
                    <div className="relative">
                      {/* Original (if comparing) */}
                      {showOriginal && originalViewBox && (
                        <div
                          className="absolute opacity-30"
                          style={{
                            transform: `scale(${previewZoom / 100})`,
                            border: '2px dashed #ef4444',
                          }}
                          dangerouslySetInnerHTML={{ __html: svgInput }}
                        />
                      )}

                      {/* Fixed */}
                      <div
                        style={{ transform: `scale(${previewZoom / 100})` }}
                        className="transition-transform"
                        dangerouslySetInnerHTML={{ __html: result.svg }}
                      />

                      {/* ViewBox Border */}
                      <div
                        className="absolute border-2 border-orange-400 pointer-events-none"
                        style={{
                          left: 0,
                          top: 0,
                          width: viewBox.width,
                          height: viewBox.height,
                          transform: `translate(${viewBox.minX}px, ${viewBox.minY}px)`
                        }}
                      >
                        <span className="absolute -top-5 left-0 text-[10px] text-orange-400 whitespace-nowrap">
                          {viewBox.minX}, {viewBox.minY}
                        </span>
                      </div>
                    </div>
                  ) : svgInput && result?.error ? (
                    <div className="flex flex-col items-center gap-2 text-red-400">
                      <AlertCircle className="w-10 h-10" />
                      <span className="text-sm">{result.error}</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3 text-slate-600">
                      <ViewBoxIcon className="w-14 h-14 opacity-50" />
                      <span>Upload SVG to preview and fix viewBox</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Comparison Toggle */}
              {svgInput && (
                <label className="flex items-center gap-2 mt-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showOriginal}
                    onChange={(e) => setShowOriginal(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-700 rounded-full peer peer-checked:bg-orange-500 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4 relative" />
                  <span className="text-sm text-slate-400 flex items-center gap-1">
                    {showOriginal ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    Show original overlay
                  </span>
                </label>
              )}
            </div>

            {/* Upload Area */}
            <div className="grid md:grid-cols-2 gap-4">
              <div
                className={`rounded-xl border-2 border-dashed transition-all cursor-pointer p-6 ${
                  dragOver
                    ? 'border-orange-400 bg-orange-400/10'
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
                <DropZoneIcon className="w-10 h-10 text-slate-600 mb-3 mx-auto" />
                <p className="text-sm text-center text-slate-400">
                  Drop <span className="text-orange-400">.svg</span> file to fix
                </p>
              </div>

              <div className="bg-slate-900/50 rounded-xl p-4 flex flex-col">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold">Paste SVG Code</h3>
                  {svgInput && (
                    <button onClick={handleClear} className="text-red-400 hover:text-red-300">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <textarea
                  value={svgInput}
                  onChange={(e) => setSvgInput(e.target.value)}
                  placeholder="<svg viewBox='0 0 24 24'>...</svg>"
                  className="flex-1 min-h-[100px] w-full bg-slate-800 border border-slate-700 rounded-lg p-3 font-mono text-xs resize-none focus:outline-none focus:ring-2 focus:ring-orange-400/50"
                  spellCheck={false}
                />
              </div>
            </div>
          </div>

          {/* Control Panel */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Box className="w-5 h-5 text-orange-400" />
              ViewBox Controls
            </h2>

            {svgInput ? (
              <>
                {/* ViewBox Fields */}
                <div className="space-y-4 mb-6">
                  {[
                    { key: 'minX', label: 'min-X', min: -100, max: 200, step: 0.5 },
                    { key: 'minY', label: 'min-Y', min: -100, max: 200, step: 0.5 },
                    { key: 'width', label: 'Width', min: 1, max: 500, step: 1 },
                    { key: 'height', label: 'Height', min: 1, max: 500, step: 1 },
                  ].map((field) => (
                    <div key={field.key}>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-sm text-slate-400">{field.label}</label>
                        <input
                          type="number"
                          value={viewBox[field.key as keyof typeof viewBox]}
                          onChange={(e) => updateViewBox(field.key, Number(e.target.value))}
                          step={field.step}
                          className="w-20 px-2 py-1 text-sm bg-slate-800 border border-slate-700 rounded text-right focus:outline-none focus:ring-1 focus:ring-orange-400/50"
                        />
                      </div>
                      <input
                        type="range"
                        min={field.min}
                        max={field.max}
                        step={field.step}
                        value={viewBox[field.key as keyof typeof viewBox]}
                        onChange={(e) => updateViewBox(field.key, Number(e.target.value))}
                        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-400"
                      />
                    </div>
                  ))}
                </div>

                {/* ViewBox Value Display */}
                <div className="bg-slate-800 rounded-lg p-3 mb-4">
                  <p className="text-xs text-slate-500 mb-1">Current viewBox</p>
                  <code className="text-sm text-orange-400 font-mono">
                    {viewBox.minX} {viewBox.minY} {viewBox.width} {viewBox.height}
                  </code>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2 mb-4">
                  <button
                    onClick={autoFit}
                    className="w-full px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm font-medium transition-colors"
                  >
                    Auto-fit to Content
                  </button>
                  <button
                    onClick={resetViewBox}
                    className="w-full px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm font-medium transition-colors"
                    disabled={!originalViewBox}
                  >
                    Reset to Original
                  </button>
                </div>{/* Stats */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-slate-800/50 rounded-lg p-3">
                    <p className="text-xs text-slate-500 mb-1">Input Size</p>
                    <p className="text-sm font-semibold">{formatFileSize(new Blob([svgInput]).size)}</p>
                  </div>
                  <div className="bg-slate-800/50 rounded-lg p-3">
                    <p className="text-xs text-slate-500 mb-1">Output Size</p>
                    <p className="text-sm font-semibold">{result ? formatFileSize(result.optimizedSize) : '--'}</p>
                  </div>
                </div>

                {/* Export */}
                {result && !result.error && (
                  <div className="pt-4 border-t border-slate-700 space-y-2">
                    <button
                      onClick={handleCopy}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm font-medium transition-colors"
                    >
                      {copySuccess ? <CheckCircle className="w-4 h-4 text-orange-400" /> : <Copy className="w-4 h-4" />}
                      {copySuccess ? 'Copied!' : 'Copy SVG'}
                    </button>
                    <button
                      onClick={handleDownload}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-orange-500 hover:bg-orange-400 text-orange-950 rounded-lg text-sm font-medium transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      Download Fixed SVG
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-8 text-slate-500">
                <p>Upload an SVG to adjust its viewBox</p>
              </div>
            )}
          </div>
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
            to="/tools/svg-to-react"
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 transition-colors"
          >
            SVG to React Converter
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <FAQSection page="fix-viewbox" />
      </div>
    </div>
  );
}
