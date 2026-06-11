// SVG Processing Utilities - Safe, defensive, production-ready

export interface ProcessingOptions {
  removeMetadata: boolean;
  removeComments: boolean;
  removeEditorTags: boolean;
  removeDimensions: boolean;
  removeEmptyGroups: boolean;
  removeUnusedAttributes: boolean;
  convertToCurrentColor: boolean;
  decimalPrecision: number;
  viewBox?: { minX: number; minY: number; width: number; height: number };
}

export interface ProcessingResult {
  svg: string;
  originalSize: number;
  optimizedSize: number;
  savings: number;
  savingsPercent: number;
  error?: string;
  viewBox: { minX: number; minY: number; width: number; height: number } | null;
  hasColors: boolean;
  elementCount: number;
}

const EDITOR_NAMESPACES = [
  'adobe',
  'illustrator',
  'ns',
  'i:pgf',
  'sketch',
  'figma',
  'xmlns:serif',
  'xmlns:xapi',
  'xmlns:dc',
  'xmlns:cc',
  'xmlns:rdf',
  'inkscape',
  'sodipodi',
];

const EDITORS = ['adobe', 'illustrator', 'figma', 'sketch', 'inkscape', 'xd'];

// Escape CSS selector for XML namespaced elements (colons need double backslash escaping)
function escapeSelector(tag: string): string {
  return tag.replace(/:/g, '\\:');
}

// Safely query all elements by tag name, handling XML namespaces
// Reserved for future use when namespace handling is needed
// function _safeQuerySelectorAll(doc: Document, tag: string): Element[] {
//   try {
//     // First try with escaped selector for namespaced tags
//     if (tag.includes(':')) {
//       const escaped = escapeSelector(tag);
//       return Array.from(doc.querySelectorAll(escaped));
//     }
//     // For non-namespaced tags, use standard querySelectorAll
//     return Array.from(doc.querySelectorAll(tag));
//   } catch {
//     // Fallback: manually search through all elements
//     return Array.from(doc.querySelectorAll('*')).filter(el =>
//       el.tagName.toLowerCase() === tag.toLowerCase()
//     );
//   }
// }

// Safely remove an element
function safeRemoveElement(el: Element): void {
  try {
    el.remove();
  } catch {
    // Fallback for older browsers
    el.parentNode?.removeChild(el);
  }
}

// Validate SVG string safely
export function validateSvg(svgString: string): { valid: boolean; error?: string } {
  if (!svgString || typeof svgString !== 'string') {
    return { valid: false, error: 'Empty or invalid input' };
  }

  const trimmed = svgString.trim();
  if (!trimmed.startsWith('<svg') && !trimmed.startsWith('<?xml')) {
    return { valid: false, error: 'Input must be a valid SVG document' };
  }

  if (trimmed.length > 10 * 1024 * 1024) {
    return { valid: false, error: 'SVG file too large (max 10MB)' };
  }

  return { valid: true };
}

// Parse SVG safely using DOMParser
export function parseSvg(svgString: string): { doc: Document | null; error?: string } {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgString, 'image/svg+xml');
    const parseError = doc.querySelector('parsererror');

    if (parseError) {
      return { doc: null, error: 'Invalid SVG syntax: ' + parseError.textContent?.slice(0, 100) };
    }

    return { doc };
  } catch (e) {
    return { doc: null, error: 'Failed to parse SVG: ' + (e instanceof Error ? e.message : 'Unknown error') };
  }
}

// Remove editor metadata comments
function removeComments(doc: Document): void {
  try {
    const walker = doc.createTreeWalker(doc, NodeFilter.SHOW_COMMENT);
    const comments: Comment[] = [];

    while (walker.nextNode()) {
      comments.push(walker.currentNode as Comment);
    }

    comments.forEach(comment => {
      if (comment.textContent) {
        const lc = comment.textContent.toLowerCase();
        if (EDITORS.some(ed => lc.includes(ed)) ||
            lc.includes('generator:') ||
            lc.includes('adobe') ||
            lc.includes('illustrator') ||
            lc.includes('figma') ||
            lc.includes('sketch')) {
          try {
            comment.remove();
          } catch {
            comment.parentNode?.removeChild(comment);
          }
        }
      }
    });
  } catch {
    // Silently fail if comment traversal fails
  }
}

// Editor tags to remove (including namespaced ones)
const EDITOR_TAGS_TO_REMOVE = [
  'metadata',
  'namedview',
  'perspective',
  'rdf:rdf',
  'cc:work',
  'dc:format',
  'dc:type',
  'dc:title',
  'rdf',
  'cc',
  'dc',
];

// Remove editor-specific metadata tags
function removeEditorMetadata(doc: Document): void {
  const svg = doc.querySelector('svg');
  if (!svg) return;

  // Remove editor namespace attributes from root SVG
  try {
    Array.from(svg.attributes).forEach(attr => {
      const name = attr.name.toLowerCase();
      if (EDITOR_NAMESPACES.some(ns => name.includes(ns.toLowerCase()))) {
        svg.removeAttribute(attr.name);
      }
    });
  } catch {
    // Silently handle attribute iteration errors
  }

  // Remove metadata elements by tag name (handles namespaces safely)
  EDITOR_TAGS_TO_REMOVE.forEach(tag => {
    try {
      // Use getElementsByTagName which works with namespaces
      const elements = doc.getElementsByTagName(tag);
      // Convert to array and remove (iterate backwards to avoid index issues)
      for (let i = elements.length - 1; i >= 0; i--) {
        try {
          elements[i].remove();
        } catch {
          elements[i].parentNode?.removeChild(elements[i]);
        }
      }
    } catch {
      // Try escaped selector as fallback
      try {
        const escaped = escapeSelector(tag);
        const els = doc.querySelectorAll(escaped);
        els.forEach(el => safeRemoveElement(el));
      } catch {
        // Ignore selector errors
      }
    }
  });

  // Remove attributes with editor namespaces from all elements
  try {
    Array.from(doc.querySelectorAll('*')).forEach(el => {
      try {
        Array.from(el.attributes).forEach(attr => {
          const name = attr.name.toLowerCase();
          if (EDITOR_NAMESPACES.some(ns => name.includes(ns.toLowerCase()))) {
            el.removeAttribute(attr.name);
          }
        });
      } catch {
        // Ignore attribute errors on individual elements
      }

      // Also check if the element itself should be removed by tag name
      const tagName = el.tagName.toLowerCase();
      if (EDITOR_TAGS_TO_REMOVE.some(t => tagName === t.toLowerCase() || tagName.includes(t.toLowerCase()))) {
        safeRemoveElement(el);
      }
    });
  } catch {
    // Silently handle iteration errors
  }

  // Remove elements in editor namespaces (rdf, cc, dc, etc.)
  const namespacePrefixes = ['rdf', 'cc', 'dc', 'adobe', 'illustrator', 'figma', 'sketch', 'inkscape', 'sodipodi'];
  namespacePrefixes.forEach(prefix => {
    try {
      // Find elements with this namespace prefix
      const allElements = doc.getElementsByTagName('*');
      for (let i = allElements.length - 1; i >= 0; i--) {
        const el = allElements[i];
        const tagName = el.tagName.toLowerCase();
        if (tagName.startsWith(prefix.toLowerCase() + ':') || tagName === prefix.toLowerCase()) {
          safeRemoveElement(el);
        }
      }
    } catch {
      // Ignore errors
    }
  });
}

// Remove width and height for responsive SVG
function removeDimensions(doc: Document): void {
  const svg = doc.querySelector('svg');
  if (!svg) return;

  try {
    svg.removeAttribute('width');
    svg.removeAttribute('height');
  } catch {
    // Silently ignore
  }
}

// Remove empty groups
function removeEmptyGroups(doc: Document): void {
  let changed = true;
  let iterations = 0;
  const maxIterations = 100; // Prevent infinite loops

  while (changed && iterations < maxIterations) {
    changed = false;
    iterations++;

    try {
      doc.querySelectorAll('g').forEach(g => {
        try {
          const hasChildren = g.children.length > 0;
          const hasContent = g.textContent?.trim().length > 0;

          if (!hasChildren && !hasContent) {
            safeRemoveElement(g);
            changed = true;
          }
        } catch {
          // Ignore errors on individual groups
        }
      });
    } catch {
      // Break on iteration errors
      break;
    }
  }
}

// Remove unused attributes
function removeUnusedAttributes(doc: Document): void {
  const svg = doc.querySelector('svg');
  if (!svg) return;

  const attrsToRemove = ['data-name', 'class'];

  try {
    attrsToRemove.forEach(attr => {
      try {
        if (svg.hasAttribute(attr)) {
          svg.removeAttribute(attr);
        }
      } catch {
        // Ignore individual attribute errors
      }
    });

    // Remove attributes that start with underscore (placeholder names)
    Array.from(svg.attributes).forEach(attr => {
      if (attr.value?.startsWith('_') || attr.name.startsWith('_')) {
        try {
          svg.removeAttribute(attr.name);
        } catch {
          // Ignore
        }
      }
    });
  } catch {
    // Ignore attribute iteration errors
  }
}

// Convert colors to currentColor
function convertToCurrentColor(doc: Document): { hasColors: boolean } {
  let hasColors = false;
  const colorAttrs = ['fill', 'stroke'];

  try {
    Array.from(doc.querySelectorAll('*')).forEach(el => {
      colorAttrs.forEach(attr => {
        try {
          const value = el.getAttribute(attr);
          if (value) {
            const lcValue = value.toLowerCase();
            // Only convert solid colors, not gradients/patterns/none
            if (lcValue !== 'none' &&
                lcValue !== 'transparent' &&
                lcValue !== 'currentColor' &&
                !lcValue.startsWith('url(')) {
              el.setAttribute(attr, 'currentColor');
              hasColors = true;
            }
          }
        } catch {
          // Ignore errors on individual attributes
        }
      });
    });
  } catch {
    // Ignore iteration errors
  }

  return { hasColors };
}

// Count decimal places in a number string
function countDecimals(numStr: string): number {
  const dotIndex = numStr.indexOf('.');
  if (dotIndex === -1) return 0;
  return numStr.length - dotIndex - 1;
}

// Trim a number to specified precision only if it has more decimals
function trimToPrecision(numStr: string, targetPrecision: number): string {
  const num = parseFloat(numStr);
  if (isNaN(num)) return numStr;

  const currentDecimals = countDecimals(numStr);

  // Only trim if current precision exceeds target
  if (currentDecimals <= targetPrecision) {
    return numStr; // Keep original, don't add trailing zeros
  }

  // Trim to target precision without adding trailing zeros
  return num.toFixed(targetPrecision).replace(/\.?0+$/, () => {
    // Keep trailing zeros only if they were there before the decimal point being significant
    const withoutTrailingZeros = parseFloat(num.toFixed(targetPrecision)).toString();
    return withoutTrailingZeros;
  });
}

// Shave decimal coordinates - only trims if existing precision exceeds target
function shaveDecimals(doc: Document, precision: number): void {
  if (precision >= 10) return; // No shaving needed for full precision
  if (precision < 0) precision = 0;

  const numericAttrs = ['x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'width', 'height'];

  // Regex to match numbers (integers and decimals) in SVG attributes
  const numberRegex = /-?\d+\.?\d*/g;

  try {
    // Query elements with numeric attributes
    const selector = '[d], [points], [x], [y], [x1], [y1], [x2], [y2], [cx], [cy], [r], [rx], [ry], [width], [height]';
    doc.querySelectorAll(selector).forEach(el => {
      try {
        // Handle standard numeric attributes
        numericAttrs.forEach(attr => {
          if (el.hasAttribute(attr)) {
            const original = el.getAttribute(attr) || '';
            const trimmed = trimToPrecision(original, precision);
            if (trimmed !== original) {
              el.setAttribute(attr, trimmed);
            }
          }
        });

        // Handle path 'd' attribute - contains command letters and numbers
        if (el.hasAttribute('d')) {
          let d = el.getAttribute('d') || '';
          let modified = false;
          d = d.replace(numberRegex, (match) => {
            const trimmed = trimToPrecision(match, precision);
            if (trimmed !== match) modified = true;
            return trimmed;
          });
          if (modified) {
            el.setAttribute('d', d);
          }
        }

        // Handle polygon/polyline points attribute
        if (el.hasAttribute('points')) {
          let points = el.getAttribute('points') || '';
          let modified = false;
          points = points.replace(numberRegex, (match) => {
            const trimmed = trimToPrecision(match, precision);
            if (trimmed !== match) modified = true;
            return trimmed;
          });
          if (modified) {
            el.setAttribute('points', points);
          }
        }

        // Handle transform attribute (contains matrix, translate, scale, rotate, etc.)
        if (el.hasAttribute('transform')) {
          let transform = el.getAttribute('transform') || '';
          let modified = false;
          transform = transform.replace(numberRegex, (match) => {
            const trimmed = trimToPrecision(match, precision);
            if (trimmed !== match) modified = true;
            return trimmed;
          });
          if (modified) {
            el.setAttribute('transform', transform);
          }
        }
      } catch {
        // Ignore errors on individual elements
      }
    });
  } catch {
    // Ignore iteration errors
  }
}

// Set viewBox
function setViewBox(doc: Document, viewBox: ProcessingOptions['viewBox']): void {
  if (!viewBox) return;

  const svg = doc.querySelector('svg');
  if (!svg) return;

  try {
    svg.setAttribute('viewBox', `${viewBox.minX} ${viewBox.minY} ${viewBox.width} ${viewBox.height}`);
  } catch {
    // Ignore attribute errors
  }
}

// Get viewBox from SVG
function getViewBox(doc: Document): ProcessingResult['viewBox'] {
  const svg = doc.querySelector('svg');
  if (!svg) return null;

  try {
    const vb = svg.getAttribute('viewBox');
    if (!vb) {
      // Try to infer from width/height
      const width = parseFloat(svg.getAttribute('width') || '0');
      const height = parseFloat(svg.getAttribute('height') || '0');
      if (width && height && !isNaN(width) && !isNaN(height)) {
        return { minX: 0, minY: 0, width, height };
      }
      return null;
    }

    const parts = vb.split(/[\s,]+/).map(Number).filter(n => !isNaN(n));
    if (parts.length === 4) {
      return {
        minX: parts[0],
        minY: parts[1],
        width: parts[2],
        height: parts[3]
      };
    }
  } catch {
    // Return null on parse errors
  }

  return null;
}

// Count elements
function countElements(doc: Document): number {
  try {
    return doc.querySelectorAll('svg *').length;
  } catch {
    return 0;
  }
}

// Main processing function
export function processSvg(svgString: string, options: ProcessingOptions): ProcessingResult {
  // Use raw string length (UTF-16 code units) for accurate byte comparison
  // This matches what the serialized output will produce
  const originalSize = svgString.length;

  try {
    const validation = validateSvg(svgString);
    if (!validation.valid) {
      return {
        svg: svgString,
        originalSize,
        optimizedSize: originalSize,
        savings: 0,
        savingsPercent: 0,
        error: validation.error,
        viewBox: null,
        hasColors: false,
        elementCount: 0
      };
    }

    const { doc, error } = parseSvg(svgString);
    if (error || !doc) {
      return {
        svg: svgString,
        originalSize,
        optimizedSize: originalSize,
        savings: 0,
        savingsPercent: 0,
        error,
        viewBox: null,
        hasColors: false,
        elementCount: 0
      };
    }

    // Process in order
    if (options.removeComments) removeComments(doc);
    if (options.removeEditorTags || options.removeMetadata) removeEditorMetadata(doc);
    if (options.removeDimensions) removeDimensions(doc);
    if (options.removeEmptyGroups) removeEmptyGroups(doc);
    if (options.removeUnusedAttributes) removeUnusedAttributes(doc);

    const { hasColors } = options.convertToCurrentColor
      ? convertToCurrentColor(doc)
      : { hasColors: false };

    if (options.decimalPrecision < 10) shaveDecimals(doc, options.decimalPrecision);
    if (options.viewBox) setViewBox(doc, options.viewBox);

    const viewBox = getViewBox(doc);
    const elementCount = countElements(doc);

    // Serialize back to string
    const serializer = new XMLSerializer();
    let result = serializer.serializeToString(doc);

    // Add XML declaration if missing
    if (!result.startsWith('<?xml')) {
      result = '<?xml version="1.0" encoding="UTF-8"?>\n' + result;
    }

    // Use raw string length for consistent measurement with originalSize
    const optimizedSize = result.length;
    const savings = originalSize - optimizedSize;
    const savingsPercent = originalSize > 0 ? (savings / originalSize) * 100 : 0;

    return {
      svg: result,
      originalSize,
      optimizedSize,
      savings,
      savingsPercent: Math.round(savingsPercent * 100) / 100,
      viewBox,
      hasColors,
      elementCount
    };
  } catch (e) {
    return {
      svg: svgString,
      originalSize,
      optimizedSize: originalSize,
      savings: 0,
      savingsPercent: 0,
      error: 'Processing failed: ' + (e instanceof Error ? e.message : 'Unknown error'),
      viewBox: null,
      hasColors: false,
      elementCount: 0
    };
  }
}

// Convert SVG attribute to React-safe format
function toCamelCase(str: string): string {
  return str.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
}

// Convert SVG to React JSX component
export function svgToReactComponent(svgString: string, componentName: string = 'Icon'): { code: string; error?: string } {
  try {
    const { doc, error } = parseSvg(svgString);
    if (error || !doc) {
      return { code: '', error };
    }

    const svg = doc.querySelector('svg');
    if (!svg) {
      return { code: '', error: 'No SVG element found' };
    }

    // Convert attributes to React-safe format
    const convertElement = (el: Element, indent: string = '      '): string => {
      const tagName = el.tagName.toLowerCase();

      // Build attributes string
      const attrs = Array.from(el.attributes)
        .map(attr => {
          const name = toCamelCase(attr.name);
          return `${name}="${attr.value}"`;
        })
        .join(' ');

      // Process children
      const children = Array.from(el.children)
        .map(child => convertElement(child, indent + '  '))
        .join('\n');

      if (children) {
        return `<${tagName} ${attrs}>\n${children}\n${indent.slice(0, -2)}</${tagName}>`;
      }

      return `<${tagName} ${attrs} />`;
    };

    // Add props spreading to SVG root
    const svgAttrs = Array.from(svg.attributes)
      .filter(attr => attr.name !== 'xmlns')
      .map(attr => {
        const name = toCamelCase(attr.name);
        return `${name}="${attr.value}"`;
      });

    svgAttrs.push('{...props}');

    // Process all children
    const childrenContent = Array.from(svg.children)
      .map(child => convertElement(child))
      .join('\n    ');

    const jsxCode = `export default function ${componentName}(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      ${svgAttrs.join('\n      ')}
    >
      ${childrenContent}
    </svg>
  );
}`;

    return { code: jsxCode };
  } catch (e) {
    return {
      code: '',
      error: 'Conversion failed: ' + (e instanceof Error ? e.message : 'Unknown error')
    };
  }
}

// Convert SVG to CSS Data URI
export function svgToDataUri(svgString: string): { css: string; error?: string } {
  try {
    // Remove XML declaration
    const cleaned = svgString.replace(/<\?xml[^?]*\?>\s*/g, '');

    // Encode for CSS
    const encoded = encodeURIComponent(cleaned)
      .replace(/'/g, '%27')
      .replace(/"/g, '%22');

    const css = `background-image: url('data:image/svg+xml;utf8,${encoded}');`;

    return { css };
  } catch (e) {
    return {
      css: '',
      error: 'Data URI generation failed: ' + (e instanceof Error ? e.message : 'Unknown error')
    };
  }
}

// Format file size
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}
