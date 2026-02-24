import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Printer, Settings2, Hash, Type, AlignCenterVertical, AlertCircle } from 'lucide-react';

const Barcode = ({ value, options, isLoaded }) => {
  const svgRef = useRef(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (isLoaded && svgRef.current && value) {
      try {
        setError(false);
        window.JsBarcode(svgRef.current, value, {
          format: 'CODE128',
          displayValue: true,
          margin: 0,
          background: 'transparent',
          ...options
        });
      } catch (err) {
        console.error('Barcode error:', err);
        setError(true);
      }
    }
  }, [value, options, isLoaded]);

  if (error) {
    return (
      <div className="text-red-500 text-xs text-center flex items-center justify-center h-full">
        <AlertCircle className="w-4 h-4 mr-1" /> Invalid Code
      </div>
    );
  }

  return (
    <svg
      ref={svgRef}
      className="max-w-full max-h-full object-contain"
      style={{ shapeRendering: 'crispEdges' }}
    />
  );
};

export default function App() {
  const [isJsBarcodeLoaded, setIsJsBarcodeLoaded] = useState(false);
  const [prefix, setPrefix] = useState('SN-');
  const [startNum, setStartNum] = useState(1);
  const [count, setCount] = useState(20);
  const [padding, setPadding] = useState(4);
  const [suffix, setSuffix] = useState('');

  const [barcodeWidth, setBarcodeWidth] = useState(1.2);
  const [barcodeHeight, setBarcodeHeight] = useState(30);
  const [fontSize, setFontSize] = useState(12);

  useEffect(() => {
    const scriptId = 'jsbarcode-script';
    if (document.getElementById(scriptId)) {
      setIsJsBarcodeLoaded(true);
      return;
    }

    const script = document.createElement('script');
    script.id = scriptId;
    script.src = 'https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js';
    script.async = true;
    script.onload = () => setIsJsBarcodeLoaded(true);
    document.body.appendChild(script);
  }, []);

  const serials = useMemo(() => {
    const result = [];
    const safeCount = Math.min(Math.max(1, count), 1000);

    for (let i = 0; i < safeCount; i += 1) {
      const currentNum = startNum + i;
      const numStr = String(currentNum).padStart(padding, '0');
      result.push(`${prefix}${numStr}${suffix}`);
    }

    return result;
  }, [prefix, startNum, count, padding, suffix]);

  const barcodeOptions = useMemo(
    () => ({
      width: barcodeWidth,
      height: barcodeHeight,
      fontSize,
      textMargin: 2
    }),
    [barcodeWidth, barcodeHeight, fontSize]
  );

  const handlePrint = () => window.print();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <style>{`
        @media print {
          @page {
            size: 30mm 15mm;
            margin: 0;
          }
          body {
            margin: 0;
            padding: 0;
            background: white;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print {
            display: none !important;
          }
          .print-only {
            display: block !important;
          }
          .print-label-page {
            width: 30mm !important;
            height: 15mm !important;
            page-break-after: always;
            display: flex !important;
            justify-content: center !important;
            align-items: center !important;
            padding: 1mm !important;
            box-sizing: border-box !important;
            overflow: hidden !important;
            background: white !important;
          }
          .print-label-page:last-child {
            page-break-after: auto;
          }
        }
      `}</style>

      <div className="no-print max-w-6xl mx-auto p-4 md:p-8 flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:w-1/3 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h1 className="text-2xl font-bold mb-1 flex items-center text-indigo-700">
              <Printer className="w-6 h-6 mr-2" />
              Label Generator
            </h1>
            <p className="text-sm text-slate-500 mb-6">
              Create Code 128 stickers for 30x15mm thermal label rolls.
            </p>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-1 space-y-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase flex items-center">
                    <Type className="w-3 h-3 mr-1" /> Prefix
                  </label>
                  <input type="text" value={prefix} onChange={(e) => setPrefix(e.target.value)} className="input" placeholder="SN-" />
                </div>
                <div className="flex-1 space-y-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase flex items-center">
                    <Type className="w-3 h-3 mr-1" /> Suffix
                  </label>
                  <input type="text" value={suffix} onChange={(e) => setSuffix(e.target.value)} className="input" placeholder="Optional" />
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-1 space-y-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase flex items-center">
                    <Hash className="w-3 h-3 mr-1" /> Start Number
                  </label>
                  <input type="number" value={startNum} onChange={(e) => setStartNum(Number(e.target.value))} className="input" min="0" />
                </div>
                <div className="flex-1 space-y-1">
                  <label className="text-xs font-semibold text-slate-600 uppercase flex items-center">
                    <Hash className="w-3 h-3 mr-1" /> Total Count
                  </label>
                  <input type="number" value={count} onChange={(e) => setCount(Number(e.target.value))} className="input" min="1" max="1000" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 uppercase flex items-center">
                  <AlignCenterVertical className="w-3 h-3 mr-1" /> Zero Padding (Digits)
                </label>
                <input type="number" value={padding} onChange={(e) => setPadding(Number(e.target.value))} className="input" min="1" max="10" />
                <p className="text-xs text-slate-400 mt-1">Example: {prefix}{String(startNum).padStart(padding, '0')}{suffix}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-sm font-bold mb-4 flex items-center text-slate-700">
              <Settings2 className="w-4 h-4 mr-2" /> Barcode Render Settings
            </h2>
            <div className="space-y-4">
              <Slider label="Bar Width" value={barcodeWidth} onChange={setBarcodeWidth} min="0.8" max="2.0" step="0.1" />
              <Slider label="Bar Height (px)" value={barcodeHeight} onChange={setBarcodeHeight} min="15" max="60" step="1" />
              <Slider label="Font Size (px)" value={fontSize} onChange={setFontSize} min="8" max="16" step="1" />
              <div className="bg-amber-50 text-amber-800 text-xs p-3 rounded-lg border border-amber-200 flex gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <p>
                  Ensure labels are not truncated. If the generated string is too long, the barcode may become
                  unscannable on a 30mm width.
                </p>
              </div>
            </div>
          </div>

          <button onClick={handlePrint} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-colors flex justify-center items-center text-lg">
            <Printer className="w-5 h-5 mr-2" /> Print {serials.length} Labels
          </button>
        </div>

        <div className="w-full lg:w-2/3">
          <div className="bg-slate-200 p-6 rounded-2xl min-h-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Preview grid (Approximate scale)</h3>
              <span className="text-xs bg-slate-300 text-slate-700 px-2 py-1 rounded-md">30mm x 15mm Box</span>
            </div>
            <div className="flex flex-wrap gap-4 justify-center items-start">
              {serials.map((serial, idx) => (
                <div key={idx} className="bg-white shadow-sm border border-slate-300 rounded-sm relative group flex items-center justify-center" style={{ width: '30mm', height: '15mm', padding: '1mm', boxSizing: 'border-box' }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-10 whitespace-nowrap">
                    Label {idx + 1}
                  </div>
                  <Barcode value={serial} options={barcodeOptions} isLoaded={isJsBarcodeLoaded} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="hidden print-only">
        {serials.map((serial, idx) => (
          <div key={`print-${idx}`} className="print-label-page">
            <Barcode value={serial} options={barcodeOptions} isLoaded={isJsBarcodeLoaded} />
          </div>
        ))}
      </div>
    </div>
  );
}

function Slider({ label, value, onChange, min, max, step }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <label className="text-xs font-medium text-slate-600">{label}</label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-1/2"
      />
      <span className="text-xs text-slate-500 w-10 text-right">{value}</span>
    </div>
  );
}
