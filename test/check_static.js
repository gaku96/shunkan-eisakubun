// ブラウザ不要の静的チェック: バージョン番号の揃いと、教材データ⇔音声ファイルの対応
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const errors = [];

// 1. リリース時に手で上げる番号が全箇所で一致しているか
const found = [];
for (const [file, re] of [
  ['index.html', /(?:style\.css|data\.js|app\.js)\?v=(\d+)/g],
  ['sw.js', /(?:shunkan-eisakubun-v|\?v=)(\d+)/g],
  ['app.js', /(?:AUDIO_VER = "v|shunkan_audio_purged_v)(\d+)/g]
]) {
  const hits = [...read(file).matchAll(re)].map(m => m[1]);
  if (!hits.length) errors.push(`${file}: バージョン番号が見つかりません`);
  hits.forEach(v => found.push(`${file}=v${v}`));
}
const versions = new Set(found.map(s => s.split('=')[1]));
if (versions.size > 1) errors.push(`バージョン不一致: ${[...new Set(found)].join(', ')}`);

// 2. 全例文に英語・日本語の音声があるか（空ファイルも不可）
const ctx = { window: {} };
vm.runInNewContext(read('data.js'), ctx);
const { PATTERNS, GRIT_PATTERNS } = ctx.window;
let cards = 0;
for (const [prefix, patterns] of [['', PATTERNS], ['grit-', GRIT_PATTERNS]]) {
  for (const p of patterns) {
    p.examples.forEach((ex, i) => {
      cards++;
      const id = `${prefix}${p.id}-${i}`;
      if (!ex.ja || !ex.en) errors.push(`${id}: ja / en が空です`);
      for (const suffix of ['', '_ja']) {
        const f = `audio/${id}${suffix}.mp3`;
        const abs = path.join(ROOT, f);
        if (!fs.existsSync(abs) || fs.statSync(abs).size === 0) errors.push(`音声なし: ${f}`);
      }
    });
  }
}

if (errors.length) {
  console.error(`静的チェック失敗 (${errors.length}件)`);
  errors.forEach(e => console.error(`- ${e}`));
  process.exit(1);
}
console.log(`静的チェックOK: ${[...versions][0]} / 例文${cards}件の音声あり`);
