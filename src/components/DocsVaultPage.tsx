import { ArrowLeft, Check, Copy, FileCode2, FileText, KeyRound, Lock, Search } from 'lucide-react';
import { Fragment, type ReactNode, useEffect, useMemo, useState } from 'react';
import { PROJECT_VAULT_DOCS } from '../data/projectDocs';
import {
  countMarkdownStats,
  filterVaultDocs,
  getCategoryLabel,
  VAULT_UNLOCK_STORAGE_KEY,
  verifyVaultPassword,
  type VaultDocCategory,
} from '../utils/docsVaultLogic';

interface DocsVaultPageProps {
  isNightTheme: boolean;
  onBackToPortal: () => void;
}

function renderInlineMarkdown(text: string): ReactNode[] {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={idx}
          className="rounded-[2px] bg-current/[0.08] px-1.5 py-0.5 font-code text-[0.88em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={idx} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      return (
        <span key={idx} className="underline decoration-current/40 underline-offset-4">
          {linkMatch[1]}
        </span>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function MarkdownDocumentBody({
  content,
  borderCol,
  muted,
  accent,
  surfaceBg,
}: {
  content: string;
  borderCol: string;
  muted: string;
  accent: string;
  surfaceBg: string;
}) {
  const lines = content.split(/\r?\n/);
  const blocks: ReactNode[] = [];

  let i = 0;
  let keyCounter = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Skip YAML frontmatter visually or display cleanly as metadata note
    if (i === 0 && line.trim() === '---') {
      const fmLines: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== '---') {
        fmLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ---
      blocks.push(
        <div
          key={`fm-${keyCounter++}`}
          className={`mb-6 border px-4 py-3 font-code text-xs leading-relaxed rounded-[2px] ${borderCol} ${surfaceBg} ${muted}`}
        >
          {fmLines.map((fl, fIdx) => (
            <div key={fIdx}>{fl}</div>
          ))}
        </div>
      );
      continue;
    }

    // Fenced code blocks
    if (line.trim().startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push(
        <pre
          key={`code-${keyCounter++}`}
          className={`my-5 overflow-x-auto border p-4 font-code text-xs leading-relaxed rounded-[2px] ${borderCol} ${surfaceBg}`}
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(line.trim())) {
      blocks.push(<hr key={`hr-${keyCounter++}`} className={`my-7 border-t ${borderCol}`} />);
      i++;
      continue;
    }

    // Headings
    const hMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const headingText = hMatch[2];
      if (level === 1) {
        blocks.push(
          <h1
            key={`h1-${keyCounter++}`}
            className={`mt-2 mb-5 border-b pb-3 font-editorial text-2xl font-semibold sm:text-3xl ${borderCol}`}
          >
            {renderInlineMarkdown(headingText)}
          </h1>
        );
      } else if (level === 2) {
        blocks.push(
          <h2
            key={`h2-${keyCounter++}`}
            className={`mt-8 mb-3 border-b pb-2 font-editorial text-xl font-semibold ${borderCol}`}
          >
            {renderInlineMarkdown(headingText)}
          </h2>
        );
      } else {
        blocks.push(
          <h3
            key={`h3-${keyCounter++}`}
            className={`mt-6 mb-2 font-editorial text-base font-semibold ${accent}`}
          >
            {renderInlineMarkdown(headingText)}
          </h3>
        );
      }
      i++;
      continue;
    }

    // Markdown table
    if (line.trim().startsWith('|') && i + 1 < lines.length && lines[i + 1].includes('---')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i]);
        i++;
      }
      const parseRow = (row: string) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const headers = parseRow(tableLines[0] ?? '');
      const bodyRows = tableLines.slice(2).map(parseRow);

      blocks.push(
        <div key={`tbl-${keyCounter++}`} className={`my-5 overflow-x-auto border rounded-[2px] ${borderCol}`}>
          <table className="w-full border-collapse text-left text-xs leading-relaxed">
            <thead className={surfaceBg}>
              <tr className={`border-b ${borderCol}`}>
                {headers.map((h, hIdx) => (
                  <th key={hIdx} className="px-3 py-2 font-semibold">
                    {renderInlineMarkdown(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className={`divide-y ${borderCol}`}>
              {bodyRows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3 py-2 align-top">
                      {renderInlineMarkdown(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Blockquote
    if (line.trim().startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ''));
        i++;
      }
      blocks.push(
        <blockquote
          key={`bq-${keyCounter++}`}
          className={`my-4 border-l-2 pl-4 py-1 text-sm leading-[1.85] ${borderCol} ${muted}`}
        >
          {quoteLines.map((ql, qIdx) => (
            <p key={qIdx} className={qIdx > 0 ? 'mt-1.5' : ''}>
              {renderInlineMarkdown(ql)}
            </p>
          ))}
        </blockquote>
      );
      continue;
    }

    // Unordered or ordered list
    if (/^\s*[-*]\s+/.test(line) || /^\s*\d+\.\s+/.test(line)) {
      const isOrdered = /^\s*\d+\.\s+/.test(line);
      const items: string[] = [];
      while (
        i < lines.length &&
        (isOrdered ? /^\s*\d+\.\s+/.test(lines[i]) : /^\s*[-*]\s+/.test(lines[i]))
      ) {
        items.push(lines[i].replace(/^\s*(?:[-*]|\d+\.)\s+/, ''));
        i++;
      }
      const ListTag = isOrdered ? 'ol' : 'ul';
      blocks.push(
        <ListTag
          key={`list-${keyCounter++}`}
          className={`my-3.5 space-y-1.5 pl-5 text-[15px] leading-[1.85] ${
            isOrdered ? 'list-decimal' : 'list-disc'
          }`}
        >
          {items.map((item, itemIdx) => (
            <li key={itemIdx}>{renderInlineMarkdown(item)}</li>
          ))}
        </ListTag>
      );
      continue;
    }

    // Empty line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Standard paragraph
    const paraLines: string[] = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^#{1,4}\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('>') &&
      !lines[i].trim().startsWith('|') &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !/^---+$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    blocks.push(
      <p key={`p-${keyCounter++}`} className="my-3.5 text-[15px] leading-[1.9] break-words">
        {renderInlineMarkdown(paraLines.join(' '))}
      </p>
    );
  }

  return <div>{blocks}</div>;
}

export function DocsVaultPage({ isNightTheme, onBackToPortal }: DocsVaultPageProps) {
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(VAULT_UNLOCK_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [category, setCategory] = useState<VaultDocCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDocId, setSelectedDocId] = useState<string>(PROJECT_VAULT_DOCS[0].id);
  const [rawMode, setRawMode] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredDocs = useMemo(
    () => filterVaultDocs(PROJECT_VAULT_DOCS, category, searchQuery),
    [category, searchQuery]
  );

  const activeDoc =
    filteredDocs.find((d) => d.id === selectedDocId) ??
    PROJECT_VAULT_DOCS.find((d) => d.id === selectedDocId) ??
    filteredDocs[0] ??
    PROJECT_VAULT_DOCS[0];

  useEffect(() => {
    if (filteredDocs.length > 0 && !filteredDocs.some((d) => d.id === selectedDocId)) {
      setSelectedDocId(filteredDocs[0].id);
    }
  }, [filteredDocs, selectedDocId]);

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyVaultPassword(passwordInput)) {
      setAuthError(null);
      setUnlocked(true);
      try {
        window.sessionStorage.setItem(VAULT_UNLOCK_STORAGE_KEY, '1');
      } catch {
        // ignore storage errors
      }
      return;
    }
    setAuthError('口令不对，请重新输入（正确口令已写明于 ThreefriendsREADME.md）。');
  };

  const handleLock = () => {
    setUnlocked(false);
    setPasswordInput('');
    setAuthError(null);
    try {
      window.sessionStorage.removeItem(VAULT_UNLOCK_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleCopyDoc = async () => {
    if (!activeDoc || typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(activeDoc.content);
      setCopiedId(activeDoc.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const pageBg = isNightTheme ? 'bg-[#141311] text-[#E4DFD5]' : 'bg-[#F4EFE6] text-[#1D1B18]';
  const muted = isNightTheme ? 'text-[#969086]' : 'text-[#6B655B]';
  const borderCol = isNightTheme ? 'border-[#2D2A24]' : 'border-[#D5CCB9]';
  const accent = isNightTheme ? 'text-[#D4A79E]' : 'text-[#8F3D38]';
  const cardBg = isNightTheme ? 'bg-[#1A1815]' : 'bg-[#EFE8DA]';
  const btnPrimary = isNightTheme
    ? 'bg-[#C88E83] text-[#141311] hover:bg-[#D9A79D]'
    : 'bg-[#8F3D38] text-[#F4EFE6] hover:bg-[#732F2B]';

  if (!unlocked) {
    return (
      <main className={`min-h-[calc(100vh-3.5rem)] transition-colors duration-200 ${pageBg}`}>
        <div className="mx-auto max-w-2xl px-4 py-12 pb-28 sm:px-6 lg:py-20">
          <button
            type="button"
            onClick={onBackToPortal}
            className={`inline-flex items-center gap-1.5 text-xs cursor-pointer hover:underline underline-offset-4 ${muted}`}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>回到刊物封面</span>
          </button>

          <section className={`mt-8 border p-7 sm:p-10 rounded-[2px] ${borderCol} ${cardBg}`}>
            <div className="flex items-center gap-2.5">
              <KeyRound className={`h-4 w-4 ${accent}`} aria-hidden="true" />
              <span className={`font-code text-xs ${muted}`}>
                项目资料与 Skill 档案室 · 共 {PROJECT_VAULT_DOCS.length} 份文稿
              </span>
            </div>

            <h1 className="mt-3 font-editorial text-2xl font-semibold tracking-tight sm:text-3xl">
              输入口令翻阅内部设定稿
            </h1>

            <p className={`mt-3 text-sm leading-[1.85] ${muted}`}>
              这里收录了《子供集》三人真实聊天语料分析、去 OOC 创作 Skill、单人档案、关系动力学、修订报告与未拆分的长篇原文，也包含项目说明文件 <code className="font-code text-xs">ThreefriendsREADME.md</code>。
            </p>

            <form onSubmit={handleUnlockSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="vault-password-input" className={`block text-xs font-medium mb-2 ${muted}`}>
                  访问口令
                </label>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    id="vault-password-input"
                    type="password"
                    autoComplete="off"
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (authError) setAuthError(null);
                    }}
                    placeholder="输入四位口令进入…"
                    className={`min-w-0 flex-1 rounded-[2px] border px-3.5 py-2.5 text-sm bg-transparent focus:outline-none ${borderCol}`}
                  />
                  <button
                    type="submit"
                    className={`rounded-[2px] px-5 py-2.5 text-xs font-medium cursor-pointer transition-colors shrink-0 ${btnPrimary}`}
                  >
                    进入档案室
                  </button>
                </div>
              </div>

              {authError && (
                <p role="alert" className={`text-xs font-medium ${accent}`}>
                  {authError}
                </p>
              )}

              <p className={`border-t pt-3 text-xs ${borderCol} ${muted}`}>
                提示：访问口令以明文记录在仓库说明文档中；进入后会在当前浏览器会话期间保持打开状态。
              </p>
            </form>
          </section>
        </div>
      </main>
    );
  }

  const activeStats = countMarkdownStats(activeDoc.content);
  const categories: VaultDocCategory[] = ['all', 'core', 'characters', 'references', 'novels'];

  return (
    <main className={`min-h-[calc(100vh-3.5rem)] transition-colors duration-200 ${pageBg}`}>
      <div className="mx-auto max-w-6xl px-4 py-8 pb-28 sm:px-6 lg:px-8 lg:py-12">
        <header className={`border-b-2 pb-6 ${borderCol}`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBackToPortal}
              className={`inline-flex items-center gap-1.5 text-xs cursor-pointer hover:underline underline-offset-4 ${muted}`}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>回到刊物封面</span>
            </button>

            <button
              type="button"
              onClick={handleLock}
              className={`inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer hover:bg-current/5 ${borderCol} ${muted}`}
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>重新锁定入口</span>
            </button>
          </div>

          <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className={`font-code text-xs ${muted}`}>
                底层文稿与创作规则库 · 已收录 ThreefriendsREADME.md 与 SKILL.md
              </p>
              <h1 className="mt-1.5 font-editorial text-2xl font-semibold tracking-tight sm:text-3xl">
                项目资料与 Skill 档案室
              </h1>
            </div>
            <p className={`font-code text-xs tabular-nums ${muted}`}>
              共 {PROJECT_VAULT_DOCS.length} 份文稿 · 可直接在线查阅或复制全文
            </p>
          </div>
        </header>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[300px_1fr] lg:gap-10 items-start">
          {/* Left File Navigation & Search */}
          <aside className="space-y-4 lg:sticky lg:top-20">
            <div className={`flex items-center gap-2 rounded-[2px] border px-3 py-2 ${borderCol}`}>
              <Search className={`h-3.5 w-3.5 shrink-0 ${muted}`} aria-hidden="true" />
              <label htmlFor="vault-search-input" className="sr-only">
                搜索文档
              </label>
              <input
                id="vault-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜文件名或关键词…"
                className="min-w-0 flex-1 bg-transparent text-xs focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="资料分类">
              {categories.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(cat)}
                    className={`rounded-[2px] border px-2.5 py-1 text-xs cursor-pointer transition-colors ${
                      active ? `${btnPrimary} border-transparent font-medium` : `${borderCol} ${muted} hover:text-current`
                    }`}
                  >
                    {getCategoryLabel(cat)}
                  </button>
                );
              })}
            </div>

            <nav aria-label="文档列表" className={`divide-y border-y max-h-[58vh] overflow-y-auto ${borderCol}`}>
              {filteredDocs.length === 0 ? (
                <p className={`py-6 text-center text-xs ${muted}`}>没有搜到匹配的文档</p>
              ) : (
                filteredDocs.map((doc) => {
                  const selected = doc.id === activeDoc.id;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => setSelectedDocId(doc.id)}
                      className={`w-full px-3 py-3 text-left cursor-pointer transition-colors ${
                        selected ? cardBg : 'hover:bg-current/[0.03]'
                      }`}
                    >
                      <p className={`font-code text-[11px] truncate ${selected ? accent : muted}`}>
                        {doc.path}
                      </p>
                      <p className="mt-1 text-xs font-semibold leading-snug">{doc.title}</p>
                      <p className={`mt-1 text-[11px] leading-relaxed line-clamp-2 ${muted}`}>
                        {doc.summary}
                      </p>
                    </button>
                  );
                })
              )}
            </nav>
          </aside>

          {/* Right Document Reader Pane */}
          <article className={`min-w-0 border p-6 sm:p-8 rounded-[2px] ${borderCol}`}>
            <div className={`flex flex-wrap items-center justify-between gap-3 border-b pb-4 ${borderCol}`}>
              <div className="min-w-0">
                <p className={`font-code text-xs ${accent}`}>{activeDoc.path}</p>
                <p className={`mt-1 font-code text-[11px] tabular-nums ${muted}`}>
                  {activeStats.lines} 行 · 约 {(activeStats.chars / 1000).toFixed(1)}k 字（{activeStats.chars} 字符）
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setRawMode((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
                >
                  {rawMode ? (
                    <>
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>排版阅读</span>
                    </>
                  ) : (
                    <>
                      <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>原始 Markdown</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => void handleCopyDoc()}
                  className={`inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-xs cursor-pointer hover:bg-current/5 ${borderCol}`}
                >
                  {copiedId === activeDoc.id ? (
                    <>
                      <Check className={`h-3.5 w-3.5 ${accent}`} aria-hidden="true" />
                      <span>已复制</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>复制全文</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="mt-6">
              {rawMode ? (
                <pre
                  className={`overflow-x-auto whitespace-pre-wrap break-words font-code text-xs leading-[1.8] p-4 border rounded-[2px] ${borderCol} ${cardBg}`}
                >
                  {activeDoc.content}
                </pre>
              ) : (
                <MarkdownDocumentBody
                  content={activeDoc.content}
                  borderCol={borderCol}
                  muted={muted}
                  accent={accent}
                  surfaceBg={cardBg}
                />
              )}
            </div>
          </article>
        </div>
      </div>
    </main>
  );
}
