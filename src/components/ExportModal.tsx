import { useMemo, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import type { GddState } from '../data/gddData';
import { generateMarkdownGdd, generateSystemPrompt } from '../utils/exportGdd';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  state: GddState;
}

export default function ExportModal({ open, onClose, state }: ExportModalProps) {
  const [mode, setMode] = useState<'prompt' | 'markdown'>('prompt');
  const [copied, setCopied] = useState(false);

  const content = useMemo(() => {
    if (!open) return '';
    return mode === 'prompt' ? generateSystemPrompt(state) : generateMarkdownGdd(state);
  }, [open, mode, state]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = content;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = (ext: 'md' | 'json') => {
    const body =
      ext === 'md'
        ? generateMarkdownGdd(state)
        : JSON.stringify(state, null, 2);
    const mime = ext === 'md' ? 'text/markdown;charset=utf-8' : 'application/json;charset=utf-8';
    const blob = new Blob([body], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jejak-sang-penjelajah-gdd.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1F1D1A]/70 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Ekspor GDD dan System Prompt"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-[#FBF9F5] border border-[#DDD5C7] rounded-xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#E5DEC9]">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#1F1D1A]">
              Ekspor Dokumen & System Prompt
            </h2>
            <p className="text-xs text-[#5C564E] mt-0.5">
              Dihasilkan langsung dari perubahan narasi, teka-teki, dan angka ekonomi Anda saat ini.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog ekspor"
            className="p-2 text-[#5C564E] hover:text-[#1F1D1A] hover:bg-[#EDE8DE] rounded-md cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-3 border-b border-[#E5DEC9] bg-[#F7F4EE] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#EDE8DE] rounded-lg">
            <button
              type="button"
              onClick={() => {
                setMode('prompt');
                setCopied(false);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'prompt'
                  ? 'bg-[#FBF9F5] text-[#1F1D1A] shadow-xs'
                  : 'text-[#5C564E] hover:text-[#1F1D1A]'
              }`}
            >
              System Prompt
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('markdown');
                setCopied(false);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'markdown'
                  ? 'bg-[#FBF9F5] text-[#1F1D1A] shadow-xs'
                  : 'text-[#5C564E] hover:text-[#1F1D1A]'
              }`}
            >
              GDD Lengkap (Markdown)
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#146B53] text-[#FBF9F5] rounded-lg hover:bg-[#0E4D3C] transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Tersalin' : 'Salin Teks'}
            </button>
            <button
              type="button"
              onClick={() => handleDownload('md')}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#CFC6B8] text-[#1F1D1A] bg-[#FBF9F5] rounded-lg hover:bg-[#EDE8DE] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Unduh .md
            </button>
            <button
              type="button"
              onClick={() => handleDownload('json')}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#CFC6B8] text-[#1F1D1A] bg-[#FBF9F5] rounded-lg hover:bg-[#EDE8DE] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Unduh .json
            </button>
          </div>
        </div>

        <div className="p-6 overflow-auto flex-1 bg-[#FBF9F5]">
          <pre className="font-mono text-xs leading-relaxed text-[#2C2925] whitespace-pre-wrap break-words bg-[#F7F4EE] border border-[#E5DEC9] rounded-lg p-4">
            {content}
          </pre>
        </div>
      </div>
    </div>
  );
}
