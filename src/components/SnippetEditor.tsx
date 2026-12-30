import { useEffect, useMemo, useRef, useState } from 'react';
import Split from 'react-split';
import CodeMirror from '@uiw/react-codemirror';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { javascript } from '@codemirror/lang-javascript';
import type { Extension } from '@codemirror/state';
import {
  ArrowLeft,
  Check,
  Copy,
  Monitor,
  ExternalLink,
  RefreshCw,
  Smartphone,
  Tablet,
} from 'lucide-react';
import type { FileTab, Snippet } from '@/types';
import { combinedHtml, openInNewTab } from '@/services/export';
import { buildLiveDocument } from '@/services/preview';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { MetadataPanel } from '@/components/MetadataPanel';

const TABS: { key: FileTab | 'meta'; label: string }[] = [
  { key: 'html', label: 'HTML' },
  { key: 'css', label: 'CSS' },
  { key: 'js', label: 'JS' },
  { key: 'meta', label: 'Metadata & Preview' },
];

const VIEWPORTS = [
  { key: 'desktop', label: 'Desktop', icon: Monitor, width: '100%' },
  { key: 'tablet', label: 'Tablet', icon: Tablet, width: 768 },
  { key: 'mobile', label: 'Mobile', icon: Smartphone, width: 375 },
] as const;

type ViewportKey = (typeof VIEWPORTS)[number]['key'];

interface Props {
  snippet: Snippet;
  theme: 'dark' | 'light';
  onChange: (patch: Partial<Snippet>) => void;
  onBack: () => void;
  toast: (msg: string, kind?: 'success' | 'error' | 'info') => void;
}

export function SnippetEditor({ snippet: s, theme, onChange, onBack, toast }: Props) {
  const [tab, setTab] = useState<FileTab | 'meta'>('html');
  const [viewport, setViewport] = useState<ViewportKey>('desktop');
  const [refreshKey, setRefreshKey] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);

  const [htmlVal, setHtmlVal] = useState(s.html);
  const [cssVal, setCssVal] = useState(s.css);
  const [jsVal, setJsVal] = useState(s.js);
  const [metaVal, setMetaVal] = useState({ title: s.title, description: s.description });

  // Debounced auto-save while editing (300ms)
  const dHtml = useDebouncedValue(htmlVal, 300);
  const dCss = useDebouncedValue(cssVal, 300);
  const dJs = useDebouncedValue(jsVal, 300);
  const dMeta = useDebouncedValue(metaVal, 300);

  const initialized = useRef(false);
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      return;
    }
    if (s.id !== lastId.current) {
      lastId.current = s.id;
      setHtmlVal(s.html);
      setCssVal(s.css);
      setJsVal(s.js);
      setMetaVal({ title: s.title, description: s.description });
      setTab('html');
    }
  }, [s]);
  const lastId = useRef(s.id);

  useEffect(() => {
    if (dHtml !== s.html || dCss !== s.css || dJs !== s.js || dMeta.title !== s.title || dMeta.description !== s.description) {
      onChange({ html: dHtml, css: dCss, js: dJs, title: dMeta.title, description: dMeta.description });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dHtml, dCss, dJs, dMeta]);

  const liveDoc = useMemo(
    () => buildLiveDocument({ html: dHtml, css: dCss, js: dJs }),
    [dHtml, dCss, dJs],
  );

  const copy = async (kind: 'html' | 'css' | 'js' | 'combined') => {
    const text = kind === 'combined' ? combinedHtml(s) : kind === 'html' ? htmlVal : kind === 'css' ? cssVal : jsVal;
    await navigator.clipboard.writeText(text);
    setCopied(kind);
    setTimeout(() => setCopied(null), 1500);
    toast(kind === 'combined' ? 'Combined HTML copied to clipboard' : `${kind.toUpperCase()} copied to clipboard`);
  };

  const extensions: Record<FileTab, Extension[]> = {
    html: [html({ autoCloseTags: true })],
    css: [css()],
    js: [javascript()],
  };

  return (
    <div className="h-full flex flex-col bg-ink-950 light-theme:bg-slate-100">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 py-2.5 border-b border-ink-700 light-theme:border-slate-200 bg-ink-900 light-theme:bg-white shrink-0">
        <button onClick={onBack} className="btn-ghost !px-2" title="Back to list">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <input
          value={metaVal.title}
          onChange={(e) => setMetaVal((m) => ({ ...m, title: e.target.value }))}
          placeholder="Untitled snippet"
          className="bg-transparent text-sm font-semibold text-slate-100 light-theme:text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500/50 rounded px-1.5 py-0.5 min-w-0 flex-1"
        />
        <span className="text-[10px] font-mono text-slate-500">{s.version}</span>
        <span className="text-[10px] text-success-400 hidden sm:flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-success-400 animate-pulse" /> Auto-saved
        </span>
        <button onClick={() => copy('combined')} className="btn-secondary !py-1.5 !px-2.5 text-xs" title="Copy Combined HTML">
          {copied === 'combined' ? <Check className="w-3.5 h-3.5 text-success-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span className="hidden md:inline">Copy Combined HTML</span>
        </button>
        <button onClick={() => openInNewTab(s)} className="btn-secondary !py-1.5 !px-2.5 text-xs" title="Open in new tab">
          <ExternalLink className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Open in New Tab</span>
        </button>
      </div>

      {/* Split panels */}
      <Split
        className="flex-1 flex min-h-0"
        sizes={[45, 55]}
        minSize={260}
        gutterSize={6}
        gutter={(index, direction) => {
          const el = document.createElement('div');
          el.className = `gutter gutter-${direction}`;
          el.style.cssText = 'width:6px;cursor:col-resize;background:var(--gutter-bg,#232a3a);transition:background .15s;';
          return el;
        }}
      >
        {/* LEFT: code tabs */}
        <div className="flex flex-col min-w-0 bg-ink-900 light-theme:bg-white overflow-hidden">
          <div className="flex items-center gap-1 px-2 pt-1.5 pb-0 border-b border-ink-700 light-theme:border-slate-200 shrink-0 overflow-x-auto">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-t-md transition whitespace-nowrap
                  ${tab === t.key ? 'bg-ink-800 light-theme:bg-slate-100 text-brand-300 border border-b-0 border-ink-700 light-theme:border-slate-200' : 'text-slate-400 hover:text-slate-200'}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex-1 min-h-0 flex flex-col">
            {tab === 'meta' ? (
              <div className="flex-1 overflow-y-auto p-4">
                <MetadataPanel snippet={s} onChange={onChange} toast={toast} />
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between px-2 py-1 shrink-0">
                  <span className="text-[10px] font-mono text-slate-500 uppercase px-1">
                    {tab === 'html' ? 'index.html' : tab === 'css' ? 'style.css' : 'script.js'}
                  </span>
                  <button
                    onClick={() => copy(tab as FileTab)}
                    className="btn-ghost !py-1 !px-1.5 text-[11px]"
                    title={`Copy ${tab.toUpperCase()}`}
                  >
                    {copied === tab ? <Check className="w-3 h-3 text-success-400" /> : <Copy className="w-3 h-3" />}
                    Copy
                  </button>
                </div>
                <div className="flex-1 min-h-0 overflow-hidden">
                  <CodeMirror
                    value={tab === 'html' ? htmlVal : tab === 'css' ? cssVal : jsVal}
                    height="100%"
                    theme={theme}
                    extensions={extensions[tab]}
                    onChange={(val) =>
                      tab === 'html' ? setHtmlVal(val) : tab === 'css' ? setCssVal(val) : setJsVal(val)
                    }
                    basicSetup={{ foldGutter: false, autocompletion: true, highlightActiveLine: true }}
                    className="h-full text-sm"
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* RIGHT: live preview */}
        <div className="flex flex-col min-w-0 bg-ink-850 light-theme:bg-slate-200 overflow-hidden">
          <div className="flex items-center justify-between px-3 py-1.5 border-b border-ink-700 light-theme:border-slate-300 shrink-0">
            <div className="flex gap-0.5">
              {VIEWPORTS.map((v) => (
                <button
                  key={v.key}
                  onClick={() => setViewport(v.key)}
                  title={v.label}
                  className={`p-1.5 rounded-md transition ${viewport === v.key ? 'bg-brand-600 text-white' : 'text-slate-400 hover:bg-ink-700 light-theme:hover:bg-slate-300'}`}
                >
                  <v.icon className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
            <span className="text-[10px] font-mono text-slate-500 hidden sm:inline">
              {VIEWPORTS.find((v) => v.key === viewport)!.width === '100%' ? '100%' : `${VIEWPORTS.find((v) => v.key === viewport)!.width}px`}
            </span>
            <button onClick={() => setRefreshKey((k) => k + 1)} className="btn-ghost !p-1.5" title="Refresh preview">
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex-1 min-h-0 overflow-auto p-2 flex justify-center">
            <iframe
              key={`${refreshKey}-${s.id}`}
              title="live-preview"
              sandbox="allow-scripts allow-modals allow-popups allow-forms"
              srcDoc={liveDoc}
              className="bg-white rounded-lg shadow-lg border border-ink-600 light-theme:border-slate-300 transition-all duration-300"
              style={{ width: VIEWPORTS.find((v) => v.key === viewport)!.width, height: '100%', minHeight: 300 }}
            />
          </div>
        </div>
      </Split>
    </div>
  );
}
