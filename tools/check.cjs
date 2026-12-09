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

// 5. 與官方開放資料逐條比對（每週修法查核一起跑；交接470）
//    node tools/check.cjs --官方            自動下載 ChLaw／ChOrder（法務部全國法規資料庫開放資料，各一個 zip）
//    node tools/check.cjs --官方 a.json b.zip 用手上的檔
const oi = process.argv.indexOf('--官方');
if (oi >= 0) officialCheck(process.argv.slice(oi + 1));

function officialCheck(files) {
  const { execFileSync } = require('child_process');
  if (!files.length) files = ['Law', 'Order'].map(k => {
    const z = path.join(require('os').tmpdir(), 'Ch' + k + '.json.zip');
    execFileSync('curl', ['-sSfL', '-m', '300', '-o', z, 'https://law.moj.gov.tw/api/Ch/' + k + '/JSON']);
    return z; });
  const O = {}; let upd = '';
  for (const f of files) {
    const raw = f.endsWith('.zip') ? execFileSync('unzip', ['-p', f, 'Ch*.json'], { maxBuffer: 1 << 30 }).toString('utf8') : fs.readFileSync(f, 'utf8');
    const j = JSON.parse(raw.replace(/^﻿/, '')); upd = j.UpdateDate || upd;
    for (const l of j.Laws || j.Orders || []) O[l.LawURL.split('pcode=')[1]] = l;
  }
  // 正規化：空白不算；相容字形換一般標點；官方私用區造字對任一字
  const MAP = { '︰': '：', '‧': '．', '˙': '．', '﹑': '、', '﹙': '（', '﹚': '）', '﹔': '；', '﹐': '，', '﹖': '？', '﹗': '！', 'ㄧ': '一' };
  const nz = s => String(s || '').replace(/\s+/g, '').replace(/[︰‧˙﹑﹙﹚﹔﹐﹖﹗ㄧ]/g, c => MAP[c]);
  const same = (a, b) => a === b || (a.length === b.length && /[-]/.test(b) && [...a].every((c, i) => c === b[i] || /[-]/.test(b[i])));
  const noteNz = s => nz(String(s || '').replace(/(^|\n)\s*\d+\./g, '$1'));
  const site = {};
  for (const f of fs.readdirSync(path.join(root, 'six')).filter(f => f.endsWith('.json'))) Object.assign(site, JSON.parse(fs.readFileSync(path.join(root, 'six', f), 'utf8')));
  window.LAWDATA = {};
  for (const f of laws) eval( // 本 repo 自己的內建法規檔，與第 1 項讀題庫同法
fs.readFileSync(path.join(root, 'law', f), 'utf8'));
  Object.assign(site, window.LAWDATA);
  const out = []; let arts = 0;
  for (const [pc, v] of Object.entries(site)) {
    const l = O[pc];
    if (!l) { out.push(pc + ' ' + v.n + '：官方開放資料沒有這部'); continue; }
    if (l.LawAbandonNote) out.push(pc + ' ' + v.n + '：官方已廢止');
    const d = l.LawModifiedDate.replace(/(\d{4})(\d\d)(\d\d)/, '$1-$2-$3');
    if (v.d !== d) out.push(pc + ' ' + v.n + '：修正日期 本站 ' + v.d + '／官方 ' + d);
    const oa = l.LawArticles.filter(a => a.ArticleType === 'A').map(a => [a.ArticleNo.replace(/\s/g, '').replace(/^第(.+)條$/, '$1'), a.ArticleContent]);
    const sa = v.a.map(a => a[0]), ok_ = oa.map(a => a[0]);
    if (sa.join() !== ok_.join()) out.push(pc + ' ' + v.n + '：條號不同 少 ' + ok_.filter(x => !sa.includes(x)).slice(0, 8).join('、') + '／多 ' + sa.filter(x => !ok_.includes(x)).slice(0, 8).join('、'));
    const sm = Object.fromEntries(v.a.map(a => [a[0], a[1]]));
    for (const [no, t] of oa) { arts++; if (no in sm && !same(nz(sm[no]), nz(t))) out.push(pc + ' ' + v.n + ' §' + no + '：條文文字不同'); }
    const fut = l.LawEffectiveDate > new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10).replace(/-/g, '');
    if ((v.e !== undefined || fut) && noteNz(v.e) !== noteNz(l.LawEffectiveNote)) out.push(pc + ' ' + v.n + '：施行註記與官方不同' + (v.e === undefined ? '（本站沒有）' : ''));
  }
  out.slice(0, 40).forEach(x => console.log('   ' + x)); if (out.length > 40) console.log('   …另 ' + (out.length - 40) + ' 筆');
  ok(!out.length, '官方開放資料（' + upd + '）逐條比對 ' + Object.keys(site).length + ' 部、' + arts + ' 條，不一致 ' + out.length + ' 筆');
}

console.log(bad ? '\n總判：紅（' + bad + ' 項），不要推' : '\n總判：綠');
process.exit(bad ? 1 : 0);
