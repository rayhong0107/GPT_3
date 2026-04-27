# Mahjong LAN Game（區域網網頁麻將）

二次元夜色風格的網頁麻將 MVP，支援 **台麻 / 日麻** 房間，使用 **React + Socket.IO + TypeScript**，並且由後端維護權威遊戲狀態。

## 1. 專案介紹

- 支援同一個 Wi‑Fi 區域網連線（主機開 server，其他裝置用主機 IP 加入）。
- 支援房間建立、加入、準備、開始。
- 支援 4 人對戰（房滿後可進觀戰，若開啟）。
- 後端驗證回合、摸牌、出牌合法性。

## 2. 功能列表（MVP）

- Lobby：暱稱、角色 emoji、台麻/日麻選擇、建立/加入房間。
- Room：房間碼顯示、4 座位、準備、房主開始。
- Game：
  - 洗牌/發牌
  - 輪流摸牌、出牌
  - 棄牌同步
  - 顯示目前回合
  - 私有手牌（只送給自己）
  - 提示事件（legal actions）
- 核心規則（mahjong-core）：
  - 牌山生成
  - 台麻/日麻發牌差異
  - 基本胡牌判定（台麻 5 面子+1 對；日麻 4 面子+1 對 + 七對子）
  - 碰、槓判定
  - 簡易建議出牌啟發式

## 3. 安裝方式

```bash
npm install
```

## 4. 啟動方式

```bash
npm run dev
```

或分開啟動：

```bash
npm run dev:server
npm run dev:client
```

預設：
- Server: `http://localhost:3001`
- Client: `http://localhost:5173`

## 5. 區網連線方式

1. 在主機（你的電腦）啟動 `npm run dev`。
2. 查主機 IP：
   - macOS / Linux: `ip a` 或 `ifconfig`
   - Windows: `ipconfig`
3. 假設主機 IP 是 `192.168.1.20`：
   - 其他裝置打開 `http://192.168.1.20:5173`
4. Client 會自動嘗試連 `http://<當前 host>:3001`，所以同網段可直接連。

## 6. 測試方式

```bash
npm run test
npm run test -w @mahjong/server
```

手動多開測試：
1. 開 2~4 個瀏覽器分頁（或不同裝置）。
2. 第一位建立房間，其他人輸入房碼加入。
3. 四人準備，房主開始。
4. 驗證回合控制、摸牌、出牌、棄牌同步。

## 7. 台麻與日麻目前支援程度

- 台麻：
  - 16/17 張發牌
  - 花牌牌組（納入牌山）
  - 標準型胡牌判定（5 面子 + 1 對）
- 日麻：
  - 13/14 張發牌
  - 標準型 + 七對子
  - 預留立直、振聽欄位

## 8. 已知限制

- 吃（Chi）、完整槓流程、完整 Ron/Tsumo UI 仍為簡化。
- 計分為可擴充 MVP，非完整正式規則點數。
- 目前 AI bot、回放、教學模式為架構預留。

## 9. 後續路線圖

- 完整 call priority（榮和 > 槓碰吃）處理。
- 補齊台麻台數與日麻番符計算。
- Bot 補位與策略升級。
- Replay viewer。
- 音效管理與角色演出。

---

## Monorepo 結構

```
mahjong-lan-game/
  apps/
    client/
    server/
  packages/
    mahjong-core/
```
