import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import { DmsState } from '../types/dms';
import { buildVanillaPrototypeFiles } from '../utils/vanillaExport';

interface SourceExportModalProps {
  open: boolean;
  onClose: () => void;
  state: DmsState;
}

export const SourceExportModal: React.FC<SourceExportModalProps> = ({
  open,
  onClose,
  state,
}) => {
  const files = useMemo(() => buildVanillaPrototypeFiles(state), [state]);
  const [selectedName, setSelectedName] = useState(files[0].filename);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const activeFile = files.find((f) => f.filename === selectedName) ?? files[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="source-export-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60"
    >
      <div className="w-full max-w-4xl max-h-[88vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h3 id="source-export-title" className="font-display text-lg font-semibold">
              Vanilla Prototype Source &amp; Documentation
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Standalone HTML5, CSS3, JavaScript, README, and Testing Notes matching Section 9 of the project specification.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close prototype source modal"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Prototype source files">
            {files.map((f) => (
              <button
                key={f.filename}
                type="button"
                role="tab"
                aria-selected={activeFile.filename === f.filename}
                onClick={() => setSelectedName(f.filename)}
                className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition-colors ${
                  activeFile.filename === f.filename
                    ? 'bg-emerald-800 dark:bg-emerald-700 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                {f.filename}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{copied ? 'Copied' : 'Copy File'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadFile(activeFile.filename, activeFile.content)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-800 hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download {activeFile.filename}</span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-6 bg-slate-950 text-slate-100">
          <div className="text-xs text-slate-400 mb-3">{activeFile.description}</div>
          <pre className="font-mono text-xs leading-relaxed whitespace-pre overflow-x-auto">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
