#!/usr/bin/env node
/**
 * Industrial Digital Twin Pro — 静态红线巡检器 (audit_twin.mjs)
 * 专治弱模型 / 国模在 3D 数字孪生开发中最高频的 10 类致命问题。
 * 用法：node scripts/audit_twin.mjs <目标源码目录或单文件>
 * 退出码：0 = 无 ERROR（允许交付），1 = 存在红线违规（必须修复）
 */
import fs from 'node:fs';
import path from 'node:path';

const target = process.argv[2];
if (!target) {
  console.error('用法: node audit_twin.mjs <src目录或HTML文件路径>');
  process.exit(2);
}

const EXTS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.html']);
const IGNORE_DIRS = new Set(['node_modules', 'dist', '.git', 'build']);

function collectFiles(p, out = []) {
  const stat = fs.statSync(p);
  if (stat.isFile()) {
    if (EXTS.has(path.extname(p).toLowerCase())) out.push(p);
    return out;
  }
  for (const name of fs.readdirSync(p)) {
    if (IGNORE_DIRS.has(name)) continue;
    collectFiles(path.join(p, name), out);
  }
  return out;
}

const RULES = [
  {
    id: 'ANTI_PLASTIC_ACES',
    level: 'ERROR',
    regex: /ACESFilmicToneMapping/g,
    msg: '检测到 ACESFilmicToneMapping（会把工业白板压灰、安全黄压脏），请改为 THREE.NeutralToneMapping（曝光 0.82~0.88）。',
  },
  {
    id: 'ANTI_PLASTIC_CLEARCOAT',
    level: 'WARN',
    regex: /\bclearcoat\s*:\s*0?\.[1-9]|\bclearcoat\s*:\s*1\b/g,
    msg: '检测到漆面启用 clearcoat（塑料玩具感头号元凶），工业涂装漆面请禁用 clearcoat，仅真实车漆清漆层允许例外。',
  },
  {
    id: 'ANTI_PLASTIC_HALF_METAL',
    level: 'WARN',
    regex: /\bmetalness\s*:\s*0\.[2-5]\d*\b/g,
    msg: '检测到半金属参数 metalness ∈ [0.2, 0.59]（易显塑料感），请严格二分为涂装 paint(0.0) 或真金属 metal(>=0.92)。',
  },
  {
    id: 'NO_R3F_MIX',
    level: 'ERROR',
    regex: /@react-three\/fiber/g,
    msg: '检测到 @react-three/fiber，大型工业孪生请使用原生 Three.js + React/Zustand 解耦架构，避免双循环与状态污染。',
  },
  {
    id: 'NO_RANDOM_KPI',
    level: 'ERROR',
    regex: /(oee|yield|count|output|rate|temp|pressure)[^\n]{0,40}Math\.random\s*\(/gi,
    msg: '检测到疑似用 Math.random() 伪造产线 KPI 数据！所有看板数据必须由纯函数仿真确定性算出。',
  },
  {
    id: 'NO_CYBER_NEON_BG',
    level: 'WARN',
    regex: /scene\.background\s*=\s*new\s+THREE\.Color\(\s*(0x0000\d\d|0x0[0-5]0[0-9][1-3][0-9]|['"]#000[0-4][1-4]\d['"])/gi,
    msg: '检测到纯黑/深蓝赛博背景，默认工业孪生推荐使用浅灰基底 #d9dfe2 或深石墨 #181c22。',
  },
  {
    id: 'SHADER_POW_NAN',
    level: 'WARN',
    regex: /\bpow\s*\(\s*(?!max\s*\(|abs\s*\(|clamp\s*\(|0\.|1\.)[a-zA-Z_][\w.]*\s*,/g,
    msg: 'Shader 中检测到未加 max(0.0, x) 保护的 pow()，负数输入将产出 NaN 并在 Bloom 下炸成全屏黑/白屏。',
  },
  {
    id: 'NATIVE_SELECT_UI',
    level: 'WARN',
    regex: /<select\b/gi,
    msg: '检测到原生 <select> 下拉框，工业 UI 建议使用统一样式的自绘下拉菜单（支持 Esc 与外点关闭）。',
  },
];

const files = collectFiles(path.resolve(target));
if (files.length === 0) {
  console.error('未找到可扫描的源码文件:', target);
  process.exit(2);
}

let allCode = '';
const findings = [];

for (const file of files) {
  const code = fs.readFileSync(file, 'utf8');
  allCode += '\n' + code;
  const lines = code.split(/\r?\n/);
  for (const rule of RULES) {
    rule.regex.lastIndex = 0;
    let m;
    while ((m = rule.regex.exec(code)) !== null) {
      const lineNo = code.slice(0, m.index).split(/\r?\n/).length;
      findings.push({
        level: rule.level,
        id: rule.id,
        file: path.relative(process.cwd(), file),
        line: lineNo,
        snippet: (lines[lineNo - 1] || '').trim().slice(0, 80),
        msg: rule.msg,
      });
    }
  }
}

// 项目级完整性检查
if (/requestAnimationFrame/.test(allCode) && !/Math\.min\s*\(\s*0\.1/.test(allCode) && !/Math\.max\s*\(\s*0/.test(allCode)) {
  findings.push({
    level: 'ERROR',
    id: 'MISSING_DT_CLAMP',
    file: '(project)',
    line: 0,
    snippet: '',
    msg: '项目使用 requestAnimationFrame 但未检测到 dt 钳位 [0, 0.1]，后台切回标签页时动画会跳变崩塌。',
  });
}

if (/WebGLRenderer/.test(allCode) && !/NeutralToneMapping/.test(allCode)) {
  findings.push({
    level: 'WARN',
    id: 'MISSING_NEUTRAL_TONEMAPPING',
    file: '(project)',
    line: 0,
    snippet: '',
    msg: '未检测到 NeutralToneMapping 设置，强烈建议配置 renderer.toneMapping = THREE.NeutralToneMapping。',
  });
}

if (/WebGLRenderer/.test(allCode) && !/window\.__twin|window\.__workshop/.test(allCode)) {
  findings.push({
    level: 'WARN',
    id: 'MISSING_DEBUG_HOOK',
    file: '(project)',
    line: 0,
    snippet: '',
    msg: '未检测到 window.__twin 调试接口，建议暴露以支持自动化验收与 60fps 虚拟时钟录屏。',
  });
}

const errors = findings.filter((f) => f.level === 'ERROR');
const warns = findings.filter((f) => f.level === 'WARN');

console.log(`\n=== Industrial Digital Twin Pro 红线审计报告 ===`);
console.log(`扫描文件数: ${files.length} | ERROR: ${errors.length} | WARN: ${warns.length}\n`);

for (const f of findings) {
  const tag = f.level === 'ERROR' ? '[ERROR]' : '[WARN ]';
  const loc = f.line > 0 ? `${f.file}:${f.line}` : f.file;
  console.log(`${tag} ${f.id} (${loc})`);
  console.log(`        ${f.msg}`);
  if (f.snippet) console.log(`        代码: ${f.snippet}`);
}

if (errors.length > 0) {
  console.log(`\n❌ 审计未通过：存在 ${errors.length} 项红线 ERROR，请先修复再交付。`);
  process.exit(1);
}
console.log(`\n✅ 审计通过（0 ERROR，${warns.length} WARN）。`);
process.exit(0);
