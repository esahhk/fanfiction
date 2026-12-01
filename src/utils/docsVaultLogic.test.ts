import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countMarkdownStats,
  DOCS_VAULT_PASSWORD,
  filterVaultDocs,
  verifyVaultPassword,
  type VaultDocMeta,
} from './docsVaultLogic';

test('verifyVaultPassword accepts plaintext pjsk and rejects other inputs', () => {
  assert.equal(DOCS_VAULT_PASSWORD, 'pjsk');
  assert.equal(verifyVaultPassword('pjsk'), true);
  assert.equal(verifyVaultPassword('  pjsk  '), true);
  assert.equal(verifyVaultPassword('PJSK'), false);
  assert.equal(verifyVaultPassword('123456'), false);
  assert.equal(verifyVaultPassword(''), false);
});

test('filterVaultDocs filters by category and case-insensitive search query', () => {
  const sampleDocs: VaultDocMeta[] = [
    {
      id: 'readme',
      path: 'ThreefriendsREADME.md',
      title: '项目总说明与指南',
      summary: '索引',
      category: 'core',
      content: '口令为 pjsk',
    },
    {
      id: 'cat',
      path: 'characters/catcat.md',
      title: '猫猫人物档案',
      summary: '语言特征',
      category: 'characters',
      content: '铁三角中的活跃调解者',
    },
  ];

  assert.equal(filterVaultDocs(sampleDocs, 'all', '').length, 2);
  assert.equal(filterVaultDocs(sampleDocs, 'core', '').length, 1);
  assert.equal(filterVaultDocs(sampleDocs, 'all', '铁三角').length, 1);
  assert.equal(filterVaultDocs(sampleDocs, 'characters', 'README').length, 0);
});

test('countMarkdownStats counts lines and non-whitespace characters cleanly', () => {
  const stats = countMarkdownStats('# 标题\n\n第一行正文');
  assert.equal(stats.lines, 3);
  assert.equal(stats.chars, 8);
});
