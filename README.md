# Norway ローカル環境

## テクニカル

- 言語：PHP 8.3.37
- フレームワーク：Laravel 12
- WEBサーバ：Apache 2.4.x

## 環境構築方法
`norway` ディレクトリ内で行います。

### envファイルの作成
```sh
cp src/.env.example src/.env
```

### コンテナのビルド・起動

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

## リリース

### デプロイ準備
ローカルPCで行います。

#### リリース用リポジトリのクローン
任意のディレクトリでクローンします。

```sh
git clone git@github.com-personal:dennie-tokyo/norway.git norway-release-work
cd norway-release-work
```

#### 本番用 .env
以下は先ほどクローンした `norway-release-work` ディレクトリで実行します。

##### .env の準備
```sh
cp src/.env.production src/.env
chmod 600 src/.env
```

##### APP_KEYの設定
作成した `src/.env` ファイルに既存の本番用 `APP_KEY` の値を設定します。
`APP_KEY`キーの値は下記を参照して下さい。

```sh
/Volumes/HDPH-UT/02_local/01_self_work/03_dennie_labo/03_dennie_trip/10_norway/00_others/app_key.txt
```

#### Laravelインストール
ホストPCにPHP、composerがない為、Docker環境で Laravelインストール(`src/vendor`) を作成します。
Docker Desktopを起動し、以下を実行します。

```sh
docker build -t norway-release-builder .
docker run --rm \
  --mount "type=bind,source=$(pwd)/src,target=/var/www/html" \
  norway-release-builder \
  composer install --no-dev --prefer-dist --optimize-autoloader --no-interaction --no-scripts
docker run --rm \
  --mount "type=bind,source=$(pwd)/src,target=/var/www/html" \
  norway-release-builder \
  composer check-platform-reqs --no-dev
```

#### リリース資材を圧縮

```sh
COPYFILE_DISABLE=1 tar \
  --exclude='./node_modules' \
  --exclude='./storage' \
  --exclude='./bootstrap/cache' \
  --exclude='./.DS_Store' \
  -czf norway-release.tar.gz -C src .
chmod 600 norway-release.tar.gz
```

### リリース資材の転送
FTPでリリース資材(norway-release.tar.gz)をサーバへ転送します。

### デプロイ
SSHでサーバーにログインし以下を行います。

#### 非公開ディレクトリ生成
SSHでサーバーにログインし、デプロイ(非公開)ディレクトリを作成します。

```sh
cd dennie.tokyo
mkdir -p norway_deploy
chmod 700 norway_deploy
```

#### リリース資材の展開
リリース資材を展開します。

```sh
mv public_html/norway-release.tar.gz norway_deploy
cd norway_deploy
mkdir norway_release
tar -xzf norway-release.tar.gz -C norway_release
cd norway_release
test -f .env
```

#### 書き込み先の準備とパッケージ検出

```sh
mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs bootstrap/cache
php -r "require 'vendor/autoload.php';"
php artisan package:discover --ansi
```

#### メンテナンス状態へ切り替える
```sh
cd ../../public_html/norway
php artisan down
```

#### バックアップ
バックアップ名を保存し、公開ディレクトリを切り替えます。

```sh
cd ..
release_stamp=$(date +%Y%m%d-%H%M%S)
backup_dir="norway_bk_${release_stamp}"
test ! -e "$backup_dir" && mv norway ../norway_deploy/"$backup_dir"
```

### リリース

#### 公開
```sh
cd ../norway_deploy
mv norway_release ../public_html/norway
```

#### キャッシュクリア 
ディレクトリ変更前に生成すると古い絶対パスがキャッシュに残る場合があるため、設定キャッシュは切り替え後に生成します。

```sh
php artisan config:cache
php artisan view:clear
php artisan up
```

### 8. 表示確認

- `https://dennie.tokyo/norway/`、日記一覧・詳細、写真一覧を確認します。
- 写真一覧をスクロールし、`/norway/all/add/photos?no=2` への追加取得と画像表示を確認します。
- スマートフォン表示と、ブラウザのコンソール・サーバーログにエラーがないことを確認します。
- `.env` やソース等へのHTTPアクセスが403または404になることを確認します。

写真は公開先の `/trip_img/norway` に別途配置されている必要があります。
元の画像とバックアップは表示確認が済むまで保持します。

### 9. 不要なリリース資材を削除

表示確認後、ローカルの `norway-release-work/norway-release.tar.gz` と、サーバーの `dennie.tokyo/norway_deploy/norway-release.tar.gz` を削除します。
ローカルのリリース用 `src/.env` も不要になったら削除してください。本番で使用中の `.env` と、切り戻し用バックアップは削除しません。

### 問題があった場合の切り戻し

同じSSHセッションで、先ほど設定した `backup_dir` を使用します。
再ログインした場合は、実際のバックアップ名を確認して `backup_dir` に設定してください。
以下は既存サイトの更新時のみ使用できます。

```sh
cd ../../norway_deploy
# public_html/norway からの相対パスです。現在地が異なる場合は調整してください。
test -d "$backup_dir"
```

バックアップが存在することを確認してから実行します。

```sh
failed_dir="norway_failed_$(date +%Y%m%d-%H%M%S)"
test ! -e "$failed_dir" && mv ../public_html/norway "$failed_dir"
mv "$backup_dir" ../public_html/norway
cd ../public_html/norway
php artisan config:cache
php artisan view:clear
php artisan up
```

失敗したリリースは公開範囲外に残します。

## その他

## 画像について
ローカル環境では、写真(画像)をWEB(`https://dennie.tokyo/trip_img/norway/...`)から取得しています。
本番環境では、ルート相対パス(`/trip_img/norway/...`)から取得しています。
上記は、APP_ENVの値により切替を行なっています。

・APP_ENV の値
- 本番: `production`
- ローカル: `local`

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
