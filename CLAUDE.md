# 法學記憶宇宙（law-universe-app）維護規則

正式站：https://italymanoec.github.io/law-universe-app/dark/
這個 repo 的 `main` 就是正式站，推上去就上線。

## 唯一來源（2026-12-04 Jeffrey：「我只要一個最新的就好」）

- 法學宇宙只剩這一個版本。Claude 版 artifact 與獨立的小六法速查頁已在 2026-12-04 刪除，不要重建。
- **這個 repo 是唯一的原始檔。** 要改就直接改 `dark/` 底下的檔，改完推 `main`。
- Mac mini 上的 `~/law-universe`、`~/law-universe-pwa`、`~/植淬工作區/法律課錄音/宇宙優化_*` 是 2026-10-10 的舊一代題庫（2,502 題）。
  **不得從那些資料夾重建後覆蓋這裡**，那樣會少 479 題，並把 2026-11-30 之後的修改蓋掉。
- `dark/README.md`、`dark/DONE*.txt` 是 2026-10 建置當時的紀錄，裡面寫的 2,502 題與建置步驟已過期，以本檔為準。

## 推上去之前一定要跑

```sh
node tools/check.cjs
```

不是全綠就不要推。它檢查：題數不得少於基準（現在 2,981 題）、`law/_pend.js` 讀得進來、
`sw.js` 列的快取檔都在、38 部內建法規檔都在。

改了 `dark/` 底下任何檔，都要把 `dark/sw.js` 第 2 行的 `VERSION` 換成新的
（格式 `old-base-YYYYMMDD` 加一個小寫字母），不然使用者手機上還是舊檔。

## 每週修法查核（雲端排程每週做，不靠 Mac mini）

步驟在 `tools/每週修法查核.md`。做完把 `dark/law/_pend.js` 最後一行
`LAWPEND_META` 的 `checked` 改成當天日期。頁面上「修法狀態查核」的日期就是讀這個值，
超過 10 天沒更新，頁面會跳警示。

## 內容標準

題庫內容要 100% 正確（Jeffrey 2026-10-06）。沒有對過官方來源的條文與解析不要寫進去；
查不到就寫查不到，不要補字。
