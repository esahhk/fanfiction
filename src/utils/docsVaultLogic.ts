// 资料库访问口令（按需求直接明文配置，同时写明于 ThreefriendsREADME.md 中）
export const DOCS_VAULT_PASSWORD = 'pjsk';

export const VAULT_UNLOCK_STORAGE_KEY = 'yehang_docs_vault_unlocked_v1';

export type VaultDocCategory = 'all' | 'core' | 'characters' | 'references' | 'novels';

export interface VaultDocMeta {
  id: string;
  path: string;
  title: string;
  summary: string;
  category: Exclude<VaultDocCategory, 'all'>;
  content: string;
}

export function verifyVaultPassword(input: string): boolean {
  return input.trim() === DOCS_VAULT_PASSWORD;
}

export function getCategoryLabel(cat: VaultDocCategory): string {
  switch (cat) {
    case 'core':
      return '指南与 Skill';
    case 'characters':
      return '人物与关系';
    case 'references':
      return '语料与对照';
    case 'novels':
      return '报告与原稿';
    default:
      return '全部文件';
  }
}

export function filterVaultDocs<T extends VaultDocMeta>(
  docs: T[],
  category: VaultDocCategory,
  query: string
): T[] {
  const normalizedQuery = query.trim().toLowerCase();
  return docs.filter((doc) => {
    if (category !== 'all' && doc.category !== category) {
      return false;
    }
    if (!normalizedQuery) return true;
    return (
      doc.title.toLowerCase().includes(normalizedQuery) ||
      doc.path.toLowerCase().includes(normalizedQuery) ||
      doc.summary.toLowerCase().includes(normalizedQuery) ||
      doc.content.toLowerCase().includes(normalizedQuery)
    );
  });
}

export function countMarkdownStats(content: string): { lines: number; chars: number } {
  if (!content) return { lines: 0, chars: 0 };
  const lines = content.split(/\r?\n/).length;
  const chars = content.replace(/\s+/g, '').length;
  return { lines, chars };
}
