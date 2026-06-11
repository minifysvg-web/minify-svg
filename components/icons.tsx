import { Moon, Sun, Github, ChevronDown, ChevronUp, ZoomIn, ZoomOut, Grid, Box, Copy, Download, Upload, Sparkles, FileCode, Code, Trash2, X, AlertCircle, CheckCircle, Info, Zap, Lock, Unlock, ArrowRight, Eye, EyeOff, Plus, Shield, Check } from 'lucide-react';

export { Moon, Sun, Github, ChevronDown, ChevronUp, ZoomIn, ZoomOut, Grid, Box, Copy, Download, Upload, Sparkles, FileCode, Code, Trash2, X, AlertCircle, CheckCircle, Info, Zap, Lock, Unlock, ArrowRight, Eye, EyeOff, Plus, Shield, Check };

// Custom VectorSprink logo
export function VectorSprink({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="8" cy="24" r="4" fill="currentColor" opacity="0.6" />
      <circle cx="16" cy="8" r="4" fill="currentColor" opacity="0.8" />
      <circle cx="24" cy="20" r="4" fill="currentColor" />
      <path
        d="M8 24L16 8M16 8L24 20M8 24L24 20"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="16" r="2" fill="currentColor" opacity="0.4" />
      <circle cx="20" cy="14" r="2" fill="currentColor" opacity="0.5" />
    </svg>
  );
}

// SVG icon
export function SvgIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M8 12L11 15L16 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// React icon
export function ReactIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 10.311C13.04 10.311 13.882 11.153 13.882 12.193C13.882 13.233 13.04 14.075 12 14.075C10.96 14.075 10.118 13.233 10.118 12.193C10.118 11.153 10.96 10.311 12 10.311ZM6.727 17.411C6.403 17.224 6.292 16.812 6.48 16.488C6.667 16.164 7.078 16.053 7.402 16.241L7.405 16.243C7.726 16.43 7.839 16.844 7.652 17.168C7.464 17.492 7.051 17.603 6.727 17.411ZM17.597 16.241C17.921 16.053 18.332 16.164 18.52 16.488C18.707 16.812 18.596 17.224 18.272 17.411C17.948 17.603 17.535 17.492 17.348 17.168C17.16 16.844 17.274 16.43 17.595 16.243L17.597 16.241ZM4.5 12.193C4.5 11.827 4.797 11.53 5.163 11.53C5.529 11.53 5.826 11.827 5.826 12.193C5.826 12.559 5.529 12.856 5.163 12.856C4.797 12.856 4.5 12.559 4.5 12.193ZM18.837 11.53C19.203 11.53 19.5 11.827 19.5 12.193C19.5 12.559 19.203 12.856 18.837 12.856C18.471 12.856 18.174 12.559 18.174 12.193C18.174 11.827 18.471 11.53 18.837 11.53ZM6.727 6.976C7.051 6.784 7.464 6.895 7.652 7.219C7.84 7.543 7.727 7.955 7.403 8.143L7.4 8.145C7.077 8.333 6.664 8.222 6.477 7.899C6.289 7.574 6.402 7.161 6.727 6.976ZM17.597 8.145L17.595 8.143C17.271 7.955 17.158 7.543 17.345 7.219C17.533 6.895 17.946 6.784 18.27 6.976C18.595 7.161 18.708 7.574 18.52 7.899C18.333 8.222 17.921 8.333 17.597 8.145ZM12 5.326C10.275 5.326 8.74 5.733 7.548 6.429C6.355 7.125 5.490 8.121 5.046 9.29C4.599 10.465 4.606 11.698 5.024 12.843C5.395 13.858 6.071 14.741 6.975 15.387C6.625 15.012 6.403 14.51 6.403 13.957C6.403 12.763 7.365 11.788 8.545 11.788C9.725 11.788 10.687 12.763 10.687 13.957C10.687 14.51 10.465 15.012 10.115 15.387C11.019 14.741 11.695 13.858 12.066 12.843C12.484 11.698 12.491 10.465 12.044 9.29C11.6 8.121 10.735 7.125 9.542 6.429C8.35 5.733 6.815 5.326 5.09 5.326H3" stroke="currentColor" strokeWidth="1.33" />
      <path d="M12 5.326C13.725 5.326 15.26 5.733 16.452 6.429C17.645 7.125 18.51 8.121 18.954 9.29C19.401 10.465 19.394 11.698 18.976 12.843C18.605 13.858 17.929 14.741 17.025 15.387C17.375 15.012 17.597 14.51 17.597 13.957C17.597 12.763 16.635 11.788 15.455 11.788C14.275 11.788 13.313 12.763 13.313 13.957C13.313 14.51 13.535 15.012 13.885 15.387C12.981 14.741 12.305 13.858 11.934 12.843C11.516 11.698 11.509 10.465 11.956 9.29C12.4 8.121 13.265 7.125 14.458 6.429C15.65 5.733 17.185 5.326 18.91 5.326H21" stroke="currentColor" strokeWidth="1.33" />
    </svg>
  );
}

// Viewbox icon
export function ViewBoxIcon({ className }: { className?: string }) {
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

// Minify icon
export function MinifyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 6H20M4 12H16M4 18H12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M17 14L20 17L17 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Drop zone icon
export function DropZoneIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="2" strokeDasharray="4 2" />
      <path d="M12 8V16M8 12H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// Premium/Pro icon
export function CrownIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 8L5 18H19L22 8L17 10L12 4L7 10L2 8Z" />
    </svg>
  );
}

// File queue icon
export function FileQueueIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="16" height="4" rx="1" stroke="currentColor" strokeWidth="2" />
      <rect x="4" y="10" width="16" height="4" rx="1" stroke="currentColor" strokeWidth="2" />
      <rect x="4" y="16" width="16" height="4" rx="1" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}
