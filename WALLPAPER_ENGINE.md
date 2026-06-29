# Wallpaper Engine（Steam）で公開する手順

このアプリは **Wallpaper Engine の「Web」タイプの壁紙**としてそのまま動きます。
（黒漆の盤面・タップ点灯・しつらえ・鐘の音まで動作します）

> ⚠️ Wallpaper Engine の Workshop は **無料配布** です。直接の販売機能はありません。
> ねらいは「和・ミニマル好きへ無料で届けて反応を見る／ファンを得る」こと。
> そこからアプリ版・物理版・受注などの“買える形”へ送客します。

## 仕組み

- `vite.config.ts` の `base: './'` で、ビルド成果物が**相対パス**になります。
  これにより `file://` で読み込む Wallpaper Engine でもそのまま動きます。
- `public/project.json` が Wallpaper Engine の**マニフェスト**です。`public/` の中身は
  ビルド時に `dist/` 直下へコピーされるので、**`dist/` フォルダがそのまま壁紙フォルダ**になります。

## 手順

### 1. 壁紙フォルダを作る

```bash
npm install
npm run build
```

→ `dist/` に `index.html` / `assets/...` / `project.json` が揃います。これが壁紙フォルダです。

### 2. プレビュー画像を用意（任意・推奨）

`dist/preview.jpg`（または `preview.gif`）を置くと一覧で映えます。
- 手早くやるなら：本番（https://wadokei-wordclock.pages.dev）か `npm run dev` を全画面にして
  スクリーンショット → `preview.jpg` として `dist/` に保存。
- 置かなくても、Wallpaper Engine のエディタ側でプレビューを生成・設定できます。

### 3. Wallpaper Engine に取り込む

1. Steam で **Wallpaper Engine** を起動
2. 右下 **「ウォールペーパーを開く（Open Wallpaper）」… → ファイルから** で
   `dist/index.html` を選ぶ（その場で壁紙として適用されます）
3. もしくは **「ウォールペーパーエディター」→ Webタイプ** で `dist` を読み込む

### 4. Workshop に公開（無料配布）

1. エディターで開いた状態で **「Workshopにアップロード」**
2. タイトル／説明／プレビュー／タグ（Clock, Minimalist, Abstract など）を設定
3. 公開範囲を選んで投稿

公開後は URL を X や Reddit（r/Japan, r/clocks, r/unixporn）に貼って反応を見ましょう。

## メモ・既知の注意

- **フォント**：Noto Serif JP を Google Fonts から読み込みます。Wallpaper Engine は
  ネット接続があれば表示できます。オフライン重視なら将来フォントを同梱に変更可能。
- **現在地（geolocation）**：壁紙の実行環境では位置情報が取れないため、自動で東京に
  フォールバックします（不定時法は日付主体なので季節変動は問題なく出ます）。
- **鐘の音**：Wallpaper Engine は音声対応。環境により最初の操作後に鳴る場合があります。
- **パフォーマンス**：1秒ごとの時刻更新のみで軽量です。
- **`dist/index.html` を普通のブラウザでダブルクリックすると真っ白**になることがあります。
  これは `file://` での ES モジュール読み込みがブラウザのCORSで止まるため。**Wallpaper Engine
  は内部のレンダラがローカル読み込みを許可しているので正しく表示されます**。動作確認は
  Wallpaper Engine 上、または本番URL（https://wadokei-wordclock.pages.dev）で行ってください。
