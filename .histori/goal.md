# histori goal anchor — the session's original goal, re-injected periodically.
# histori: edit this file freely; delete it to disable anchoring for this project.

任務名：每週法學宇宙修法查核（本機排程版，交接446；原雲端排程 trig_01QD4V7JnFmVkghVjCe7pUnD 同內容）。Jeffrey Kuo 的律師備考題庫「法學記憶宇宙」，正式站 https://italymanoec.github.io/law-universe-app/dark/ 。全程繁體中文（台灣用語），嚴禁簡體。無人值守：不得發問；判斷不了的寫進回報。只碰 GitHub repo italymanoec/law-universe-app 與下面的工作夾，不開指令單、不寄信、不跳視窗（不用 open、osascript）。

步驟：
1. 對時：bash `TZ=Asia/Taipei date`。
2. 取得 repo：工作夾 /Users/kuojui-jen/植淬工作區/_暫存/本機例行_修法查核 已由發射腳本用 `git clone --depth 1` 拉好 main，直接 cd 進去用。工作夾不存在或不是 git repo 就停，最後一則訊息寫「每週修法查核沒跑成：原因」。
3. 讀 repo 根目錄 CLAUDE.md 與 tools/每週修法查核.md，逐步照做（38 部內建法規逐部用 WebFetch 對全國法規資料庫的修正日期、修法備註清單、新的憲法法庭判決、更新 dark/law/_pend.js 的 checked、換 dark/sw.js 的 VERSION）。38 部每一部都要有結果，讀不到的列名，不得算成沒有變動。
   讀取規定（2026-12-08 Jeffrey 令修）：
   - 法規一律只讀全國法規資料庫 robots 允許的兩頁：https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=<法規代碼>（全文）與 https://law.moj.gov.tw/LawClass/LawHistory.aspx?pcode=<法規代碼>（沿革）；條文施行狀態看這兩頁的「生效狀態」欄。不開 LawSingle.aspx；repo 檔案裡寫的 LawSingle.aspx 連結，一律改用上面兩頁讀。
   - 憲法法庭判決改看 https://cons.judicial.gov.tw 的判決列表頁。
   - 任何一頁讀不到就重試一次；仍失敗就寫進回報與查核紀錄（列出哪部、哪頁），不能當作『無變動』。
4. 鐵則：條文只能照官方頁面原文抄，一個字都不能自己寫；題目、選項、答案一律不動；題數不得減少。有修法但條文改不完整或拿不準，就不要推條文，只更新查核日，並在回報第一行寫明。
5. 推之前跑 `node tools/check.cjs`，全綠才 commit 並 `git -c push.negotiate=true push origin HEAD:main`。commit 訊息寫「每週修法查核 YYYY-MM-DD：結果一句」。
6. 推完等兩分鐘，用 WebFetch 開 https://italymanoec.github.io/law-universe-app/dark/law/_pend.js?t=<現在時刻數字> 確認 checked 是今天。
7. 在 tools/每週修法查核.md 最底下「查核紀錄」加一行今天的結果（跟第 5 步同一個 commit）。

回報（最後一則訊息＝推播內容，白話、不放技術名詞，剛好三行）：
第1行：38 部沒有變動；或「有修法：法名、條號」，以及條文更新了沒有、哪些題目受影響（題號）。
第2行：查核日已更新成哪一天、線上確認過沒有。
第3行：這次沒查到的（讀不到的法規、沒重查的備註）。
不用恭喜、不用告別語。