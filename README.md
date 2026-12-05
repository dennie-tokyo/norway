# Norway ローカル環境

## テクニカル

- 言語：PHP 8.3.37
- フレームワーク：Laravel 12
- WEBサーバ：Apache 2.4.x

## 環境構築方法

### 起動方法

```sh
docker compose up -d --build
```

### アクセス

```sh
http://localhost:8080
```

## ディレクトリ説明

```text
norway/
├── docker/              # Apacheの設定とコンテナ起動スクリプト
├── src/                 # Laravelアプリケーション本体. コンテナにマウントされる
├── Dockerfile           # PHP・Apacheのコンテナイメージ定義
├── compose.yaml         # ポート・環境変数・ボリュームなどのDocker設定
└── README.md            # ローカル環境の説明
```

## ファイルと設定

`src` はコンテナにマウントされるため、PHP・Blade・CSS・JSの編集が反映されます。
依存パッケージと実行時ファイルはDockerの `vendor` / `storage` ボリュームに保存します。
起動時にlockファイルどおりの依存関係をインストールし、必要なディレクトリを作成します。
`.env` がなければ `.env.example` から作成し、APP_KEYが空の場合に生成します。
既存の `.env` のDB関連設定よりComposeのファイル保存設定が優先されます。
`composer update` やDBマイグレーションは実行しません。

Apacheは専用の公開ディレクトリを使用し、既存の `index.php` を呼び出します。
静的ファイルは `src/css`、`src/js`、`src/images`、`src/img` のみ公開します。
ポートはローカルホストのみに公開しています。この構成はローカル開発用です。

## 画像について

旅行写真の参照先 `/img/...` に対応する `src/img` は元のリポジトリに含まれていません。
写真を表示するには、元サイトの画像を同じディレクトリ構成・大文字小文字で `src/img` に配置してください。
`src/images` に含まれる画像はローディング表示等のUI素材です。
Google Fonts、Bootstrap、jQuery等の外部CDN素材にはインターネット接続が必要です。


## その他

### docker操作

```sh
# 起動・停止（データは保持）
docker compose up -d
docker compose stop
# ログ・状態確認
docker compose logs --tail=100 web
docker compose ps
# テスト・ルート確認
docker compose exec web php artisan test
docker compose exec web php artisan route:list
```

### 8080ポートが使用されている場合の起動方法
8080が使用中の場合は `NORWAY_PORT=8081 docker compose up -d` で変更できます。
次回以降も同じ環境変数を指定してください。
