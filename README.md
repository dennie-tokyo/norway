# norway リポジトリ

## 1. テクニカル

- 言語：PHP 8.3.37
- フレームワーク：Laravel 12
- WEBサーバ：Apache 2.4.x

## 2. 前提
写真がサーバの公開ディレクトリ `/trip_img/norway` に別途配置されている必要があります。

## 3. 環境構築方法

### 3.1. リポジトリのクローン
任意のディレクトリでクローンします。

```sh
git clone git@github.com-personal:dennie-tokyo/norway.git
```

### 3.2. envファイルの作成
`norway` ディレクトリ内で行います。

```sh
cd norway
cp src/.env.example src/.env
```

### 3.3. APP_KEYの設定
作成した `src/.env` ファイルにローカル環境用 `APP_KEY` の値を設定します。<br>
`APP_KEY`キーの値は下記を参照して下さい。

```sh
/Volumes/HDPH-UT/02_local/01_self_work/03_dennie_labo/03_dennie_trip/10_norway/00_others/app_key.txt
```

### 3.4. コンテナのビルド・起動

```sh
docker compose up -d --build
```

### 3.5. アクセス

```sh
http://localhost:8080
```

## 4. ディレクトリ説明

```text
norway/
├── docker/              # Apacheの設定とコンテナ起動スクリプト
├── src/                 # Laravelアプリケーション本体. コンテナにマウントされる
├── Dockerfile           # PHP・Apacheのコンテナイメージ定義
├── compose.yaml         # ポート・環境変数・ボリュームなどのDocker設定
└── README.md            # ローカル環境の説明
```

## 5. リリース

### 5.1. デプロイ準備
ローカルPCで行います。

#### 5.1.1. リリース用リポジトリのクローン
任意のディレクトリでクローンします。

```sh
git clone git@github.com-personal:dennie-tokyo/norway.git norway-release-work
```

#### 5.1.2. 本番用 .env
以下は先ほどクローンした `norway-release-work` ディレクトリで実行します。

##### 5.1.2.1. .env の準備
```sh
cd norway-release-work
cp src/.env.production src/.env
```

##### 5.1.2.2. APP_KEYの設定
作成した `src/.env` ファイルに既存の本番用 `APP_KEY` の値を設定します。
`APP_KEY`キーの値は下記を参照して下さい。

```sh
/Volumes/HDPH-UT/02_local/01_self_work/03_dennie_labo/03_dennie_trip/10_norway/00_others/app_key.txt
```

##### 5.1.2.3. パーミッションの設定
```sh
chmod 600 src/.env
```

#### 5.1.3. Laravelインストール
本番のPHPのバージョンに合わせたDocker環境で、依存パッケージ (`src/vendor`) とパッケージ検出結果を作成します。<br>
Docker Desktopを起動し、以下を実行します。

```sh
docker build --build-arg PHP_VERSION=8.3.37 -t norway-release-builder .
mkdir -p src/storage/framework/cache/data src/storage/framework/sessions src/storage/framework/views src/storage/logs src/bootstrap/cache
```

```sh
docker run --rm \
  --mount "type=bind,source=$(pwd)/src,target=/var/www/html" \
  norway-release-builder \
  composer install --no-dev --prefer-dist --optimize-autoloader --no-interaction
```

```sh
docker run --rm \
  --mount "type=bind,source=$(pwd)/src,target=/var/www/html" \
  norway-release-builder \
  composer check-platform-reqs --no-dev
```

#### 5.1.4. リリース資材の圧縮
本番用の `.env` と `vendor` を含めて、ローカルPCでリリース資材を圧縮します。

```sh
COPYFILE_DISABLE=1 tar --no-xattrs \
  --exclude='./.env.example' \
  --exclude='./.env.production' \
  --exclude='./node_modules' \
  --exclude='./storage/logs/?*' \
  --exclude='./storage/framework/cache/data/?*' \
  --exclude='./storage/framework/sessions/?*' \
  --exclude='./storage/framework/views/?*' \
  --exclude='./.DS_Store' \
  -czf norway-release.tar.gz -C src .
```

#### 5.1.5. パーミッションの設定
```sh
chmod 600 norway-release.tar.gz
```

### 5.2. リリース資材の転送
FTPでリリース資材(norway-release.tar.gz)をサーバへ転送します。<br>
FTPは公開ディレクトリにしか転送出来ません。

・公開ディレクトリ
```sh
dennie.tokyo/public_html
```

### 5.3. デプロイ
SSHでサーバーにログインし以下を行います。

#### 5.3.1. 非公開ディレクトリ生成
デプロイ(非公開)ディレクトリを作成します。

```sh
cd dennie.tokyo
mkdir -p norway_deploy
chmod 700 norway_deploy
```

#### 5.3.2. リリース資材の展開
リリース資材を展開します。

```sh
mv public_html/norway-release.tar.gz norway_deploy
cd norway_deploy
mkdir norway_release
tar -xzf norway-release.tar.gz -C norway_release
cd norway_release
test -f .env
```

#### 5.3.3. バックアップ
既存の公開ディレクトリをバックアップします。<br>
切り替え中は短時間アクセスできなくなります。

```sh
cd ..
release_stamp=$(date +%Y%m%d-%H%M%S)
backup_dir="norway_bk_${release_stamp}"
test ! -e "$backup_dir" && mv ../public_html/norway "$backup_dir"
```

### 5.4. リリース

#### 5.4.1. 公開

```sh
mv norway_release ../public_html/norway
```

### 5.5. 表示確認

- `https://dennie.tokyo/norway/`、日記一覧・詳細、写真一覧を確認します。
- 写真一覧をスクロールし、`/norway/all/add/photos?no=2` への追加取得と画像表示を確認します。
- スマートフォン表示と、ブラウザのコンソール・サーバーログにエラーがないことを確認します。
- `.env` やソース等へのHTTPアクセスが403または404になることを確認します。

### 5.6. (問題があった場合)リリースの切り戻し
リリースの切り戻しには、`backup_dir` を使用します。

#### 5.6.1. バックアップディレクトリの確認
サーバに再ログインした場合は、実際のバックアップ名を確認して `backup_dir` に設定してください。

```sh
# dennie.tokyo/norway_deploy にいることを確認します。
pwd
test -d "$backup_dir"
```

#### 5.6.2. 切り戻し
バックアップが存在することを確認してから実行します。

```sh
failed_dir="norway_failed_$(date +%Y%m%d-%H%M%S)"
test ! -e "$failed_dir" && mv ../public_html/norway "$failed_dir"
mv "$backup_dir" ../public_html/norway
```

### 5.7. 不要なリリース資材を削除
- ローカルのリリース作業ディレクトリ `norway-release-work`
- サーバのリリース作業ディレクトリ `dennie.tokyo/norway_deploy`

## 6. 画像について
サーバ上の `trip_img/norway/` にある写真はディレクトリ全体を1つのZIPファイルにまとめて、ローカルPCの以下の場所にバックアップとして保管します。<br>
なお、写真の追加・更新・削除を予定していません。

```text
/Volumes/HDPH-UT/02_local/01_self_work/03_dennie_labo/03_dennie_trip/10_norway/99_写真バックアップ/
```

ファイル名は日付を使った `norway_YYYYMMDD.zip` 形式です。<br>
日付はサーバ上の写真をZIPファイルにまとめた日になります。<br>
例えば、2026年12月9日にZIPファイルを作成したら `norway_20261209.zip` です。

### 6.1. 写真のバックアップ
サーバ上の写真をZIPにまとめてローカルPCに保存します。

#### 6.1.1. 画像の圧縮
SSHでサーバにログインし、ホームディレクトリから以下を実行します。<br>
写真はすでに圧縮されているため、`-0`（無圧縮）と `-r`（サブディレクトリを含める）を指定します。

```sh
cd dennie.tokyo/public_html/trip_img &&
archive="../norway_$(date +%Y%m%d).zip" &&
test ! -e "$archive" &&
zip -0 -r "$archive" norway/ &&
unzip -tq "$archive" &&
ls -lh "$archive"
```

`unzip -tq` の実行後に、以下のようなメッセージが表示されることを確認します。これは、ZIPファイルの整合性チェックでエラーが検出されなかったことを示します。

```text
No errors detected in compressed data of ../norway_20261209.zip.
```

#### 6.1.2. 画像のダウンロードと確認

##### 6.1.2.1. 画像のダウンロード
FTPのルート（`dennie.tokyo/public_html/`）からZIPファイルをバイナリモードでダウンロードし、第6節冒頭の `99_写真バックアップ/` に保存します。

##### 6.1.2.2. 画像の確認
ターミナルでそのディレクトリに移動し、ZIPファイルの破損がないか確認します。<br>
以降の例では `norway_20261209.zip` を実際のファイル名に置き換えてください。

```sh
cd /Volumes/HDPH-UT/02_local/01_self_work/03_dennie_labo/03_dennie_trip/10_norway/99_写真バックアップ
unzip -tq norway_20261209.zip
```

以下のようなメッセージが表示され、ダウンロードしたZIPファイルの整合性チェックでエラーが検出されなかったことを確認します。

```text
No errors detected in compressed data of norway_20261209.zip.
```

#### 6.1.3. zipファイルの削除
エラーがないことを確認したら、サーバ上のZIPファイルを削除します。

### 6.2. バックアップからの復元
ローカルPCで管理している画像をサーバ上に展開します。<br>

#### 6.2.1. 画像圧縮ファイルのアップロード
復元するZIPファイルをFTPのバイナリモードでサーバの以下のディレクトリにアップロードします。

```text
dennie.tokyo/public_html/
```

#### 6.2.2. 画像圧縮ファイルの展開
SSHでサーバにログインし、以下を実行します。ZIP内の最上位に `norway/` があるため、展開先には親ディレクトリの `trip_img/` を指定します。

```sh
cd dennie.tokyo/public_html &&
archive="norway_20261209.zip" &&
unzip -tq "$archive" &&
mkdir -p trip_img &&
unzip -n "$archive" -d trip_img/
```

`-n` は既存の同名ファイルを残し、不足分だけを復元します。同名のファイルが破損している場合は、そのファイルを退避してから展開してください。

#### 6.2.3. 表示確認と後片付け
写真一覧と日記詳細で画像が表示されることを確認します。
確認後、ZIPファイル `dennie.tokyo/public_html/norway_20261209.zip` を削除します。

## 7. その他

### 7.1. 画像について
画像の取得先が環境により異なります。<br>
APP_ENVの値によって切り替わります。

| 環境 | APP_ENV | 画像取得先 |
| --- | --- | --- |
| 本番 | `production` | `/trip_img/norway/...` |
| ローカル | `local` | `https://dennie.tokyo/trip_img/norway/...` |

### 7.2. docker操作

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

### 7.3. 8080ポートが使用されている場合の起動方法
8080が使用中の場合は `NORWAY_PORT=8081 docker compose up -d` で変更できます。
次回以降も同じ環境変数を指定してください。
