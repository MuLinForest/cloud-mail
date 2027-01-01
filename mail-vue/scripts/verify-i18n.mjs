// 建置前檢查：zh-tc 的翻譯鍵必須跟 zh / en 完全一致。
//
// 背景：上游新增 i18n key 時不會動到我們的 zh-tc.ts，繁體介面就會顯示原始 key。
// 過去 rebase 後曾累積 40+ 個缺譯沒被發現。這裡讓 build 直接失敗。
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'

function parseKeys(source) {
  const keys = new Set()
  let inPerms = false
  for (const line of source.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('//')) continue
    if (inPerms) {
      if (trimmed.startsWith('}')) {
        inPerms = false
        continue
      }
      const m = trimmed.match(/^(?:"([^"]+)"|'([^']+)'|([A-Za-z0-9_\u4e00-\u9fff]+))\s*:/)
      if (m) keys.add(`perms.${m[1] ?? m[2] ?? m[3]}`)
      continue
    }
    const tabs = line.match(/^\t*/)[0].length
    const depth = tabs > 0 ? tabs : Math.floor(line.match(/^ */)[0].length / 4)
    if (depth !== 1) continue
    const m = trimmed.match(/^([A-Za-z0-9_\u4e00-\u9fff]+)\s*:/)
    if (!m) continue
    if (m[1] === 'perms') {
      inPerms = true
      continue
    }
    keys.add(m[1])
  }
  return keys
}

async function loadKeys(file) {
  return parseKeys(await readFile(file, 'utf8'))
}

function describeDiff(base, baseName, target, targetName) {
  const missing = [...base].filter((k) => !target.has(k))
  const extra = [...target].filter((k) => !base.has(k))
  const out = []
  if (missing.length) out.push(`${targetName} 缺少 ${missing.length} 個（對比 ${baseName}）: ${missing.join(', ')}`)
  if (extra.length) out.push(`${targetName} 多出 ${extra.length} 個（對比 ${baseName}）: ${extra.join(', ')}`)
  return out
}

const bundles = [
  {
    name: 'web',
    files: {
      zh: 'src/i18n/zh.ts',
      en: 'src/i18n/en.ts',
      'zh-tc': 'src/i18n/zh-tc.ts',
    },
  },
  {
    name: 'worker',
    files: {
      zh: '../mail-worker/src/i18n/zh.ts',
      en: '../mail-worker/src/i18n/en.ts',
      'zh-tc': '../mail-worker/src/i18n/zh-tc.ts',
    },
  },
]

let failed = false
for (const bundle of bundles) {
  const keys = {}
  for (const [lang, rel] of Object.entries(bundle.files)) {
    keys[lang] = await loadKeys(path.resolve(process.cwd(), rel))
  }
  for (const base of ['zh', 'en']) {
    for (const lang of ['zh', 'en', 'zh-tc']) {
      if (lang === base) continue
      const problems = describeDiff(keys[base], base, keys[lang], lang)
      for (const problem of problems) {
        console.error(`[verify-i18n] ${bundle.name}: ${problem}`)
        failed = true
      }
    }
  }
  if (!failed) {
    console.log(`[verify-i18n] ${bundle.name} OK: zh/en/zh-tc 各 ${keys.zh.size} 個鍵`)
  }
}

if (failed) process.exit(1)
