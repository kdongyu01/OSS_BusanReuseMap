import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises'

const inputPath = process.env.AUDIT_INPUT ?? 'artifacts/npm-audit.json'
const outputPath = process.env.AUDIT_REPORT ?? 'artifacts/security-audit-report.md'
const raw = JSON.parse(await readFile(inputPath, 'utf8'))
const counts = raw.metadata?.vulnerabilities ?? { info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0 }
const hasHighOrCritical = (counts.high ?? 0) + (counts.critical ?? 0) > 0

const lines = [
  '# 의존성 보안 스캔 리포트 (npm audit)',
  '',
  `- 생성 시각: ${new Date().toISOString()}`,
  `- 전체 취약점: ${counts.total ?? 0}건`,
  '',
  '| 심각도 | 건수 |',
  '|---|---:|',
  `| Critical | ${counts.critical ?? 0} |`,
  `| High | ${counts.high ?? 0} |`,
  `| Moderate | ${counts.moderate ?? 0} |`,
  `| Low | ${counts.low ?? 0} |`,
  `| Info | ${counts.info ?? 0} |`,
  '',
  hasHighOrCritical
    ? '> High 이상 취약점이 발견되어 자동 이슈 알림 대상입니다.'
    : '> High/Critical 취약점이 발견되지 않았습니다.',
]

await mkdir(outputPath.split(/[\\/]/).slice(0, -1).join('/') || '.', { recursive: true })
await writeFile(outputPath, `${lines.join('\n')}\n`)
if (process.env.GITHUB_OUTPUT) {
  await appendFile(process.env.GITHUB_OUTPUT, `has_high_or_critical=${hasHighOrCritical}\n`)
}
console.log(`Security audit report written to ${outputPath} (high/critical=${hasHighOrCritical})`)
