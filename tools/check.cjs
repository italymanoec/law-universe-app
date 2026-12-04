// 推上正式站前的守門檢查：node tools/check.cjs
// 任一項不過就 exit 1，不要推。
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', 'dark');
const BASELINE_QUESTIONS = 2981; // 題數只准增加；真的要減，先改這個數字並在 commit 訊息寫原因
const LAW_FILES = 38;

let bad = 0;
const ok = (pass, msg) => { console.log((pass ? '綠 ' : '紅 ') + msg); if (!pass) bad++; };

// 1. 題數
global.window = {};
for (const f of fs.readdirSync(path.join(root, 'qb')).filter(f => f.endsWith('.js'))) {
  try { eval(fs.readFileSync(path.join(root, 'qb', f), 'utf8')); }
  catch (e) { ok(false, 'qb/' + f + ' 讀不進來：' + e.message); }
}
const qbd = window.QBD || {};
const total = Object.values(qbd).reduce((a, x) => a + (Array.isArray(x) ? x.length : (x && Array.isArray(x.q) ? x.q.length : 0)), 0);
ok(total >= BASELINE_QUESTIONS, '題數 ' + total + '（基準 ' + BASELINE_QUESTIONS + '，不得少）');

// 2. 修法備註檔
try {
  eval(fs.readFileSync(path.join(root, 'law', '_pend.js'), 'utf8'));
  const m = window.LAWPEND_META || {};
  ok(Array.isArray(window.LAWPEND_DATA) && window.LAWPEND_DATA.length > 0, '修法備註 ' + (window.LAWPEND_DATA || []).length + ' 筆');
  ok(/^\d{4}-\d{2}-\d{2}$/.test(m.checked || '') && /^\d{4}-\d{2}-\d{2}$/.test(m.data_date || ''), '查核日 ' + m.checked + '／資料日 ' + m.data_date);
  ok(!(m.checked > new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10)), '查核日沒有寫成未來的日期');
} catch (e) { ok(false, 'law/_pend.js 讀不進來：' + e.message); }

// 3. 內建法規檔
const laws = fs.readdirSync(path.join(root, 'law')).filter(f => /^[A-Z]\d+\.js$/.test(f));
ok(laws.length === LAW_FILES, '內建法規檔 ' + laws.length + ' 部（應為 ' + LAW_FILES + '）');
for (const f of laws) {
  const head = fs.readFileSync(path.join(root, 'law', f), 'utf8').slice(0, 400);
  if (!/"n":"[^"]+","d":"\d{4}-\d{2}-\d{2}"/.test(head)) ok(false, 'law/' + f + ' 開頭沒有法名與修正日期');
}

// 4. 快取清單
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const ver = (sw.match(/const VERSION = '([^']+)'/) || [])[1];
ok(!!ver, '快取版本 ' + ver);
const pre = JSON.parse((sw.match(/const PRECACHE = (\[[^\]]*\]);/) || [, '[]'])[1]);
const missing = pre.filter(p => !fs.existsSync(path.join(root, p)));
ok(pre.length > 0 && missing.length === 0, '快取清單 ' + pre.length + ' 檔' + (missing.length ? '，缺：' + missing.join('、') : '都在'));

console.log(bad ? '\n總判：紅（' + bad + ' 項），不要推' : '\n總判：綠');
process.exit(bad ? 1 : 0);
