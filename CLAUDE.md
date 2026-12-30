@AGENTS.md

# Vocafy

ボカロ曲（合成音声の曲）を、ボカロPごとに聴ける音楽プレイヤー風のサイト。Janify（`~/Repository/janify`）のボーカロイド版。公開先は <https://vocafy.kkweb.io/> 。
2026-10-08 に壁打ちで合意し、同じセッションで公開まで進めた。その会話は nagara-kaigo のリポジトリで始めたもので、このリポジトリのメモリには何も残っていない。経緯はこのファイルがすべて。

## 現在地（2026-10-08）

- **2026-10-13 に、本人が開発を打ち止めにした。** 需要は小さいとみた（スマホでは画面を消すと止まり、音楽プレイヤーとして使われにくい。YouTube の自動再生・配信・Kiite と役目が重なる）。宣伝も、HN・Product Hunt は済み、Reddit は消され、AlternativeTo は審査中。公開と毎週の自動の取り込みは続けている
- **Google Play には出さない**（2026-12-11 に決定）。中身の主役が他人の MV で、Play の知的財産ポリシー（answer/9888072）に触れるおそれがあるため
- 画面は、トップ・ボカロP（一覧と詳細）・年代（一覧と年）・歌声（一覧と詳細）・日付（`/days/10-09` の形。トップからはリンクしておらず、トップの「再生」で移る再生用の画面 `/days/10-09/play` が入り口）・設定・利用規約・プライバシーポリシー。プレイヤーは全ページ共通
- 本番と手元の DB は、0012 まで当ててある（2026-10-12。0012 の Topic の印と MV への切り替えは、取り込みを走らせずに手元の VocaDB の返事から書き足した（Topic 6528 曲・MV に切り替え 96 曲）。0011 の英語の名前は、取り込みを走らせずに手元の VocaDB の返事から書き足し、ボカロPの分は `pnpm song-names` で入れた）。0005 のローマ字は、取り込みを走らせずに手元の VocaDB の返事から書き足した（20613 曲中 9538 曲）。表を変えたら、push より先に下の「本番の DB への取り込み」の手順で本番にも当てる。当てずに push すると、Vercel のビルドの頭の `migrate --check`（`vercel.json`）が当てていない名前を出して落ち、前の版が本番に残る。ビルドで使わない列でも気づけるように入れた（2026-10-09）。自動で当てる形にしなかったのは、本番の表を人の確認なしに書き換えないため
- 本番と手元の DB に、VocaDB の評価点の上位 1600 曲・ニコニコの伝説入り・YouTube で100万回以上の曲を種にして取り込んだ（2026-10-09）。ボカロP 759 人・25210 曲・歌声 1074。DB は手元で 30MB で、Neon の無料プランの上限（0.5GB）にはまだ遠い
  - 2026-10-09 に、補助（調声など）で載った作者を拾わないように直し、それで入っていた 1533 曲・16 人を本番と手元の DB から消した（`scripts/lib/pick.ts` の producersOf）。作者不明の入れ物（Unknown producer(s)）の 1321 曲と、ずきお・かごめPなどの曲。取り込みは足すだけで消さないので、拾い方を狭めたときは外れた曲を手で消す。消し方は、外れた人の complete を false にし、complete の作者が1人もいない曲を消す
  - 2026-10-12 に、作者を作曲・作詞をした人だけに絞った（本人と決めた。`pick.ts` の AUTHOR_ROLES）。編曲・調声・ミックスだけで載った人は作者にしない。作曲・作詞の人が1人もいない曲だけ、いままでどおり Producer の人を全員作者にする。DECO＊27 の「Sprite Girl」が編曲の emon(Tes.) の画面に、調声の仕事が多いびびの画面に他人の曲が 250 曲中 249 曲並んでいた。外れた作者の行 2602・曲が0になった 29 人（complete を false に）・全曲を取った作者がいなくなった 929 曲（キッドPなど 401 人の曲。調声などで関わった人の全曲に紛れて入っていた）を本番と手元の DB から消した
    - 同じ日に、編曲だけで載った人でも、本家の動画を自分のアカウントから上げていれば作者に戻すようにした（本人と決めた。`pick.ts` の arrangedOnly・markUploaders、`scripts/lib/uploaders.ts`）。ずきおの「制空権」が、作曲・作詞のアキバヲタPだけの曲になって消えていた。emon(Tes.) が編曲した DECO＊27 の曲は DECO＊27 が上げているので戻らない。調声・ミックスだけの人は戻さない。照らし合わせは名前でなくアカウントの番号で行う（YouTube は Data API のチャンネルの番号、ニコニコは getthumbinfo のユーザーの番号を、VocaDB のボカロPのリンクと比べる。リンクは Official 以外・閉じたものも使う）。投稿者名とボカロPの名前は揃っておらず、名前の近さで比べると人違いが起きるため。確かめるのは全曲を取ったボカロPの分だけ。手元の全体の取り込みで 455 件中 71 曲が戻った（ハニーワークス 24 曲・アンメルツP 6 曲・shu-t 6 曲など）。結果は `data/raw/uploaders.json` に1年残す。初回はニコニコに約 400 本聞くので7分ほどかかる
  - ページは配備までデータを読み直さない（revalidate = false）。本番の DB に取り込んでも、次に push して配備されるまで画面には出ない
  - 種と曲数: 200 → 5415 曲、400 → 8170 曲、800 → 12954 曲、1600 → 18584 曲（流せない動画を外して 18582 曲）。種を2倍にしても曲は1.5倍ほど（新しく入る人ほど曲が少ない）
  - 伝説入り: ニコニコの合成音声のタグで100万再生以上の 1119 本のうち、VocaDB に引き当てて入れられたのが 906 曲。評価点の 1600 曲と重なる曲が多く、新しい種は 263 曲・ボカロPは 57 人増えて 20635 曲（流せない動画を外して 20613 曲）
  - YouTube の再生数: 2018年以降で VocaDB の評価点が 10 以上の曲（約2万曲）を候補にし、本家の動画の再生数が100万回以上の 1580 曲を種にした。ボカロPは 257 人増えて 26796 曲（流せない動画を外して 26743 曲）。VocaDB で票は少ないが YouTube で聴かれている最近の曲を拾うための線。再生数は `data/raw/youtube/views.json` に残し、30日たったものだけ聞き直す。2万本で 400 単位ほど（無料枠は1日 10,000 単位）
  - 鍵は `.env.local` の YOUTUBE_API_KEY（Google Cloud の vocafy プロジェクト。使える API は YouTube Data API v3 だけに絞った）。本番の DB に取り込むときも、この鍵を環境変数で渡す
  - 月・歌声の年の一覧は、ページ番号で分けず、スクロールで続きを出す（2026-10-09。`virtual-song-list.tsx`）。数千曲の一覧もあるので、TanStack Virtual で見えている行だけを描き、曲は `/api/list` から 300 曲ずつ、見えてきたぶんだけ読む。一覧の高さは曲の総数から最初に取る。`/years/2010/2` のような住所は残し、開くとそのページの先頭までスクロールする。初めは 300 曲ずつのページ番号で分けていたが、本人が「ページャーはレガシー」とした。別の画面から戻ったときの位置は、ブラウザに任せて正しく戻る。十数行ずれて見えたのは、確かめに使った Playwright が、画面の外に描いてある予備の行を押す前に自動でスクロールしていたためだった（見えている行を座標で押すと、ぴったり戻った）。ボカロPの一覧も、ページに分けず全員を1つの格子にし、見えている段だけを描く（2026-10-09。`virtual-producer-grid.tsx`）。全員を描くと 775 人で HTML が 1.7MB になったので 120 人ずつのページに分けていたが、データは小さいので全員分を最初に渡す。前の住所（`/producers/page/2`）は残し、そのページの先頭の人までスクロールして開く
- 公開中。GitHub は piro0919/vocafy（公開）の main、Vercel は kk-web チームの vocafy。main に push すると本番に出る
- 手元に push していないコミットがあるかは `git status` で確かめる

## 作業の進め方

- push は、頼まれた機能や一連の直しがそろって検査も通った良い区切りで、聞かずにまとめて1回する。1件直すたびには push しない（配備のたびに費用がかかる。2026-12-30 に本人が変更）
- コミットは英語の Conventional Commits。**件名は小文字で始める**（commitlint の subject-case。`Orbitron` のような固有名詞も小文字にしないと落ちる）。本文の末尾に `🤖 Generated with Claude Code`
- lefthook が pre-commit で整形・lint・型・秘密情報、pre-push でテストをかける。**フックを迂回しない。** 2026-10-08 に迂回したコミットで整形漏れが CI まで漏れた
- 画像（アイコンなど）を ChatGPT で作るときは、プロンプトを本人に渡さず、Claude が Playwright（`mcp__playwright-login__*`。Google のログインで ChatGPT に入れる）で生成させて取り出す。生成された画像は `blob:` の URL なので、ページの中で canvas に描いて PNG にして取り出す
- 見た目を変えたら、手元でビルドして Playwright で明るい画面と暗い画面を撮って確かめる

## 手順

```bash
pnpm install
pnpm db:up               # 手元の Postgres（compose.yaml、ポート 5434）
pnpm migrate             # db/migrations/ を当てる
pnpm ingest --seeds 1600 # VocaDB から取り込む。--dry で数えるだけ。いまの線は 1600
pnpm dev -p 3100
```

- `.env.local` は `DATABASE_URL=postgres://vocafy:vocafy@localhost:5434/vocafy` のほか、YOUTUBE_API_KEY とログインの鍵（BETTER_AUTH_SECRET・BETTER_AUTH_URL・GOOGLE_CLIENT_ID・GOOGLE_CLIENT_SECRET）。サイトを動かすだけなら DATABASE_URL だけでよい
- `pnpm song-names` は、ボカロPの英語の名前の補充と、出し直しの版の名前の借り入れを、取り込みを待たずに行う。`--days 365` で1年分の曲の名前も聞き直す
- 手元のサーバーは 3100 番で立てる（`pnpm dev -p 3100`）。Google のログインの戻り先が localhost:3100 のため
- 住所に `?mock-niconico-blocked` を付けると、iPad の Safari でニコニコの曲が止められたあとの状態で開く（開発用のサーバーだけ。`player-provider.tsx` の mockNiconicoBlocked）。連続再生で飛ばす曲の印、ラジオ画面と次に流れる曲の板から外す見た目を、パソコンで確かめるためのもの。画面を移ると住所から外れるので付け直す
- VocaDB の返事は `data/raw/vocadb/` に残り、次からはそれを読む（git には入れない）。30日たつと取り直す（`scripts/lib/vocadb.ts` の MAX_AGE_DAYS）。ニコニコの伝説入りの一覧も30日。問い合わせは1秒に1回まで
- 取り込みは、YouTube の動画が流せるかを oEmbed で確かめる（`scripts/lib/youtube.ts`）。流せない動画の曲はニコニコに切り替え、ニコニコにも無ければ DB から消す。結果は `data/raw/youtube/oembed.json` に残し、30日たったものだけ確かめ直す。初回は 1万4千本で数分かかった。流せないのは、1万4千本を確かめた初回で 25 本、2万 929 本に増えた 2026-10-09 で 103 本（ニコニコに切り替え 50 曲・外す 53 曲）
  - 埋め込みを止めている動画（動画は生きているが、ほかのサイトでは流せない）にも oEmbed が 200 以外を返すかは未確認
- **ブラウザとサーバーのエラー、押したのに鳴らなかった曲を Sentry に送る**（2026-10-14 に本人と決めた）。送り先は Sentry の kk-web の組織（無料の Developer。chappie・koidamashii・jumps-lab・spatto と月 5,000 件を分け合う。入れた日のこの30日で、ほかのプロジェクトの分は3件）の vocafy。DSN は Vercel の production の NEXT_PUBLIC_SENTRY_DSN だけにあり、手元と CI では送らない。直すときは Sentry の課題を読み、原因ごとに直す。Playwright（`mcp__playwright-login__*`）で kk-web.sentry.io に入っていれば、ページの中から `/api/0/organizations/kk-web/issues/?project=4512250988003328` を読める
  - 新しい課題と、閉じた課題の再発は、メールで届く（2026-10-14 に作った Sentry の通知「Notify Suggested Assignees」。vocafy だけが対象。それまで vocafy には課題の通知が無かった）
  - 死活監視（Uptime Monitor）は 2026-10-14 に作られていて（作った人の欄は空。Sentry が自動で作ったとみているが確かめていない）、トップを1分ごとに叩いていた（Vercel の Firewall の画面で、24時間 約7,800件のうち 1,400件）。2026-11-19 に、本人に任されて10分ごとにした（画面の「保存」では変わらず、API の `PUT /api/0/projects/kk-web/vocafy/uptime/10640970/` で変えた。そのとき mode が 3 から 1 に変わった。意味は確かめていない）。3回続けて落ちると課題になるので、落ちてから知らせが来るまで約30分
  - 棚卸しはスキル `sentry`（`.claude/skills/sentry/`。「Sentry 見て」）で行う（2026-10-14）。集めて振り分けて報告し、直すのは本人が選んだものだけ。発生が増えたら、同じスキルを Owler から週1回呼ぶ
  - 押したのに鳴らないのは `src/components/player/watch.ts` で拾う。プレイヤーの知らせ（自分で押した曲がブラウザに止められた・動画そのもの以外の理由で流せなかった）と、鳴る前に同じ曲を15秒以内に押し直した（行・帯の ▶）とき。時間で切る見張りは置かない（本人と決めた）。自動で進んだ先の曲が止められたのと、YouTube の 100・101・150 は送らない。直前のプレイヤーの知らせ（load・playing・paused・blocked・error）を記録として添える
  - ブラウザでは SDK を束ねず、Sentry の読み込み役（Loader Script、1KB ほど）だけを置き、本体は送るときに読み込む（`src/instrumentation-client.ts`・`src/lib/sentry.ts`）。年の画面で配る JavaScript（圧縮後 272KB）が、@sentry/nextjs で 156KB、@sentry/browser に要る仕組みだけでも 127KB 増え、読み込み役にすると 1KB だった。前の2つは `src/lib/sentry.ts` が env.ts を読んでいて、zod（約 90KB）もブラウザに入っていた分を含む。それを除いた見込みは @sentry/nextjs で約 66KB・@sentry/browser で約 37KB（除いて測り直してはいない）。DSN は env.ts を通さず process.env から直に読む。読み込み役の設定（本体の版・性能の計測と録画を切る）は Sentry のプロジェクトの Client Keys にある
  - サーバーは `src/instrumentation.ts` の @sentry/nextjs（onRequestError）。サーバーから届くかは確かめていない
  - 1つのタブ（サーバーは1つのプロセス）から送るのは10件まで（`sentry.ts` の MAX_EVENTS）。DSN ごとの上限は無料プランでは付けられなかった。IP アドレスは送らず、Sentry の側でも保存しない設定にした
  - ソースマップは、ビルドの環境に SENTRY_AUTH_TOKEN があるときだけ、next.config.ts の withSentryConfig（`@sentry/nextjs/config`）がビルドの最後に Sentry へ上げ、配る側からは消す。無ければ包まず、いままでと同じビルド。包むと Turbopack が配るファイルに対応付けの印（debug ID）を入れ、年の画面で圧縮後 約 2.5KB 増える（偽の鍵で測った）。鍵は Sentry の kk-web の組織の Organization Tokens の vocafy（2026-10-14 に本人が作った）で、Vercel の production の SENTRY_AUTH_TOKEN にだけ入れた。`.env.local` には入れない（入れると手元と E2E のビルドのたびに上げる）。同じ日に手元のビルドで上げられることを確かめた。ビルドの記録に出る onRouterTransitionStart の ACTION REQUIRED は画面の移動の計測のためのもので、計測は使わないので無視してよい
- 再生中に流せなかった動画も拾う（2026-10-09）。YouTube の 100・101・150 とニコニコの error を、プレイヤーが `/api/unplayable` に知らせる（`src/components/player/report.ts`）。API は知らせを信じず、oEmbed かニコニコの getthumbinfo（失敗か `embeddable` が 0 なら流せない）に問い合わせ直し、流せないときだけ `unplayable` の表に書いて曲を直す（YouTube が駄目ならニコニコに切り替え、無ければ外す）。DB を起こすのはそのときだけ
  - 作り直すのはその曲のボカロPの画面（日本語と英語）だけ。ほかの画面は次の配備で反映される（全部を作り直すと、開かれるたびに DB を読むため）。年の月・歌声の年・日付の一覧も、2026-11-19 からは1日ごとに作り直さないので、流せない曲が次の配備まで残る。作り直す住所は rewrites の先の `/ja/producers/…`・`/en/producers/…` で渡す。2026-11-19 までは頭に言語の無い住所で渡していて、Next.js の revalidatePath の資料によれば作り置きは消えていなかった
  - ニコニコのセンシティブ扱いの動画は、getthumbinfo では embeddable が 1 のまま、埋め込みのページだけが 403 で「この動画はニコニコ動画でのみ視聴できます」を出す（2026-10-11、「ぱんつのうた」で分かった）。プレイヤーには error（code は sensitive_video）が届いて次へ飛ぶが、API が getthumbinfo だけで確かめていたので外れなかった。API は埋め込みのページの 403 も見るようにした。同じ日に、ニコニコだけの 5443 曲の埋め込みのページを1秒に1回聞いて、403 の 46 曲と動画が消えた 6 曲を本番と手元の DB から外した（`unplayable` に記録済み）。取り込みも、YouTube で流せない曲のニコニコの埋め込みのページを1秒に1本聞き、403・404 なら外す（2026-10-11 に足した。`scripts/lib/niconico.ts` の deadNiconico。消えた動画も 404 を返すので、getthumbinfo は聞かない）。結果は `data/raw/niconico/embed.json` に残して30日たったものだけ聞き直す。足したときは、同じ日に確かめ終えていた DB の5414本を確かめ済みとして控えに入れた。30日たつと手元の全体の取り込みで約5400本を聞き直すので、90分ほどかかる。Actions は控えが無いが、新しく入る曲の分だけなので数本。300本（MAX_DEAD_NICONICO）を超えたら書かずに止める
  - 取り込みも `unplayable` の表を見る。見ないと、手元の確かめの結果（30日残る）で外した曲が戻る
  - DB に書く行は `scripts/lib/catalog-write.ts` の catalogRows で作り、writeCatalog で1つのトランザクションで書く（2026-10-12 に ingest.ts から分けた）。書き方の決まり（全曲を取った印と種の印は外さない、画像は空で上書きしない、リンクは全曲を取った人だけ書き換える、作者と歌声は入れ直す）は `test/db/catalog-write.test.ts` が確かめる。取り込みは DB の接続を1つ使い回す（前は問い合わせごとに作って閉じていた）。同じ動画は1曲にだけ使う決まり（オリジナル曲を先に、出し直しの版は古いものから動画を取る。DB のほかの曲がもう使っている動画の版は外す）は `scripts/lib/pick.ts` の dropSharedVideos（2026-10-12 に ingest.ts から分けた。テストあり）
- **新しく出た曲は自動で足す**（2026-10-09）。GitHub Actions の `ingest.yml` が、月曜の午前4時（日本時間）に本番の DB へ `ingest --recent 30` を走らせ、Vercel の Deploy Hook（vocafy の「ingest」、main を配備）で配備し直す。手でも Actions の画面から走らせられる
  - `--recent 30` は、この30日に出たオリジナル曲を VocaDB に日付で聞き、取り込み済みのボカロPの曲を足す。種の入れ替え・評価点の更新はしない。それは手元の全体の取り込みでやる。月の最初の回（日本時間で1日〜7日）だけ、続けて1年分の曲の英語の名前とローマ字を聞き直す（上の「英語にも対応する」）
  - 新しいボカロPも拾う（2026-10-09）。伝説入りと YouTube で100万回以上の線を全体の取り込みと同じにして、この1年に出た曲だけを見る（`ingest.ts` の NEW_PRODUCER_DAYS）。評価点の上位1600曲は見ない。1年以内の曲が歴代の上位に入ることはまれで、入る曲はたいてい再生数の線にも掛かるため、VocaDB に毎週聞く十数回を省いた。掛かった曲の作者でまだ全曲を入れていない人がいれば、その人の全曲を入れる。前は取り込み済みの人の曲しか足さず、新しい人は手元で全体の取り込みを回すまで入らなかった。1年より後に線を越えた人は、手元の全体の取り込みで拾う。VocaDB に聞くのは毎週50回ほど（Actions には控えが無く毎回取り直す。1回に100曲ずつ聞く。VocaDB の上限が100で、前は50曲ずつだった）、YouTube Data API は50単位ほど。新しい人が20人（MAX_NEW_PRODUCERS）を超えたら書かずに止める。2026-10-09 の手元の試しで、ルシノを未取り込みにすると拾われて48曲入った
  - 最初は全体の取り込みを週2回自動で回す形で作った。Actions には控えが無いので初回に VocaDB へ約7000回聞く作りで、同じ日に VocaDB の API が 503 で1時間ほど止まったこともあり、日付で聞く形に変えた。止まった原因がこちらかは分からない
  - 鍵はリポジトリの secrets の PROD_DATABASE_URL（DATABASE_URL_UNPOOLED の値）・VERCEL_DEPLOY_HOOK。YOUTUBE_API_KEY（新しいボカロPを再生数の線で拾うのに使う）
  - 人の目を通さないので、YouTube で流せないとみなした動画が300本（`ingest.ts` の MAX_DEAD）を超えたら書かずに止める。数えるのはその回に確かめ直した本数だけ（`scripts/lib/dead.ts`。2026-10-12 まで `unplayable` の表の行も足していて、表は増える一方なのでいずれ毎回止まるところだった）。VocaDB が 503・429 を返したとき、つながらなかったとき（2026-10-12 に足した）は 1・2・4・8 分待って聞き直す。止まると GitHub からメールが来る。取り込みは足すか書き換えるだけで、消すのは流せないと確かめた曲だけ
  - **表を変えたときは、push より先に本番に当てる**のは変わらない。自動の取り込みは表を変えない
- **Renovate の依存の更新だけの push は、本番に配備しない**（2026-11-19 に本人が決めた。`scripts/vercel-ignore.sh`、vercel.json の ignoreCommand）。前の本番の配備から増えたコミットがすべて renovate[bot] のものなら飛ばす。配備のたびに作り置きのページが捨てられ、DB を起こし直すため（11-15〜16 は Renovate のマージだけで8回配備していた）。飛ばした更新は、次に人が push したときか、毎週の取り込みのあとの配備で一緒に出る。Renovate の PR（ブランチが `renovate/` で始まる）のプレビューも作らない（同じ日に本人が決めた。プレビューのビルドも本番の DB を 約 46MB 読むため。PR の確かめは Actions の CI が受け持つ）。人のブランチのプレビューは作る
  - この判定は Deploy Hook の配備にも掛かり、Vercel からは push と見分けられない（[Vercel Community](https://community.vercel.com/t/vercel-deployment-canceled-when-using-ignored-build-step-with-deploy-hooks/34210)）。そこで、先頭のコミットから30分たった配備は作り、取り込みの仕事は、先頭が Renovate のマージから30分たっていなければ、たつまで待ってから Deploy Hook を呼ぶ（`ingest.yml` の deploy。Renovate の lock file の更新は月曜の午前5時までに入り、取り込みの午前4時と重なりうる）。判定のテストは `test/vercel-ignore.test.ts`
- **VocaDB に聞くのは1日 750 回まで**（2026-10-12 に本人と決めた。`scripts/lib/vocadb.ts` の DAILY_LIMIT）。VocaDB の API の決まり（[Public API](https://wiki.vocadb.net/docs/public-api) の API usage rules）が、事前の許可なく1日に数千回聞くことを DoS 攻撃とみなし IP を締め出しうるとしているため。10-09 には許可なく 6 千回あまり聞いていた。実際に聞いた回数（控えを読んだ分は除き、聞き直しは含む）を日本の暦の日ごとに `data/raw/vocadb-count.json` に数え、達したら取り込みを止める。返事は控えに残るので、次の日に同じコマンドを走らせれば続きから進む。DB に書くのは全部が揃った日だけ。全体の取り込みは、前回から30日たっていると約 2,000 回聞くので3日ほどかかる（動画と曲の対応・歌声の名前と元の歌声は中身が変わらないので控えを1年残す。STABLE_DAYS。動画が VocaDB に無かった返事だけは30日）。毎週の自動の取り込みは約 50 回（月の最初の回で約 240 回）で上限に掛からない。VocaDB の利用条件は CC BY 4.0 で、求められているのはリンクを置くことだけ（利用規約のページに置いてある）。連絡先は support@vocadb.net・Discord・VocaDB の中で MikuMod へのメッセージ（[Contact](https://wiki.vocadb.net/docs/contact)）。2026-10-13 の時点で、本人が VocaDB にメールを送ってある（中身と返事の有無はここに書いていない）
- **本番の DB への取り込み（手で）**: `vercel env pull <ファイル> --environment production --scope kkweb` で接続先を取り、`DATABASE_URL_UNPOOLED` の値を `DATABASE_URL` にして `pnpm exec tsx scripts/migrate.ts` と `scripts/ingest.ts` を走らせる。取り込みは表ごとに1回で書くので、書く時間は短い（200 曲の種で 6 秒ほど）。VocaDB の返事が手元に残っていれば、取りに行く時間もかからない
  - **取り込んだら、本番を配備し直す**（`vercel redeploy vocafy.kkweb.io --target production --scope kkweb`）。ページは時間では作り直さず、配備ごとに作り置くので、配備し直さないと新しい曲が出ない。Vercel は新しい配備で作り置きを捨てる（[ISR の資料](https://vercel.com/docs/incremental-static-regeneration)「each new deployment uses its own ISR cache」）
- **表を変えるとき**: `db/migrations/` に番号の続きでファイルを足す。本番に当て済みのファイルは書き換えない。コミット済みのファイルを書き換える・消すコミットは lefthook が止める（`.lefthook/pre-commit/migrations.sh`。まだ push していない自分のファイルを直すだけなら `LEFTHOOK_EXCLUDE=migrations`）。列や表を消す・型や名前を変えるような書き方は squawk が止める（`.squawk.toml`、2026-10-12）。フックを通らなかったコミット（`--no-verify`）に備え、CI（ci.yml の check）も push の前の先頭と比べて同じ2つを確かめる。消すときは、使うのをやめた版を配備してから次のファイルで消し（0009 の kana_row と同じ）、その文の上に `-- squawk-ignore ban-drop-column` のように書く
- 検査は `pnpm typecheck` / `lint` / `format:check` / `knip` / `test` / `test:db` / `test:e2e`。`test:db` は catalog.ts の問い合わせを確かめる。手元の Postgres（`pnpm db:up`）の中にテスト用の DB（vocafy_test）を毎回作り直し、ファイルごとに自分のデータを入れる（`test/db/`）。取り込んだ台帳の DB には触らない。`scripts/migrate.ts` のテスト（`test/db/migrate.test.ts`）だけは、使い捨ての DB（vocafy_migrate_test）を作って本物のスクリプトを走らせる（`--check` で失敗すること、2本同時でも二度当てないこと）。表の変更のファイル名の決まり（`0001_xxx.sql` の形だけ、番号順）は `scripts/lib/migrations.ts` の1か所に置き、migrate.ts とテスト用の DB の準備が使う。E2E は本番のビルドを立ち上げ、手元の DB を読む。本物の YouTube とニコニコは使わず、`e2e/fixtures.ts` が偽の YouTube の仕組み（iframe_api）と偽のニコニコの埋め込みのページを返す（2026-10-12。ニコニコの偽物は 2026-10-13 に、空のページから、読み込めた・再生中・一時停止・位置を知らせ返し、届いた知らせを埋め込みの中の `window.__received` に残すものにした。開き直して戻したニコニコの曲を `from` で渡すことを確かめるため。本物を使っていたころは、CI では YouTube が流せずに曲が勝手に進み、手元と動きが違った）。偽物は勝手に次の曲へ進まないので、曲送りを確かめるテストは Shift+N などで送る。テストは `@playwright/test` ではなく `./fixtures` から test と expect を読む。CI は Postgres を立てて `db/fixture.sql`（DECO＊27 の10曲。2026-11-26 に4曲から増やした。ボカロPの画面が noindex になる9曲以下だと Lighthouse の SEO が落ちるため）を入れる
  - スマホとタブレットの動画の画面で、動画・題名・一覧・再生の帯が重ならないことは `e2e/layout.spec.ts` が位置で確かめる（2026-10-13）。幅 412px と iPad の縦向きの 744px。位置は html の印と globals.css の変数の掛け合わせで決まり、同じ日に3件続けて崩れていた（最後の曲が帯の裏・iPad の幅で題名が動画に接する・流している行へ送ると動画の裏に寄る）。3件とも、直す前に戻すとこのテストが落ちることを確かめた。fixture は曲が少ないので、一覧が帯の裏まで届くよう縦を詰めて測る
  - `lint` は、何も確かめずに通るテスト（確かめる文が無い、条件やループの中にしか無い）も落とす（2026-10-12。eslint-plugin-hollow-tests、`eslint.config.mjs`）。書き下しの配列を回すループと、決まった数だけ回すループは必ず回るので通る。計算した結果を回すときは、ループの前に空でないことを確かめる。プラグインは本人が出しているもので、`pnpm-workspace.yaml` の minimumReleaseAgeExclude で3日待たずに入れる
  - CI と取り込みの仕事の準備（pnpm・Node・依存を入れる）は `.github/actions/setup` の一か所にまとめた（2026-10-12）。Node の版は `.nvmrc`（24）に書き、Vercel はプロジェクトの設定（Node.js 24.x）でそろえる。E2E のブラウザは Playwright の版ごとに Actions のキャッシュに残す
  - CI は Lighthouse も別の仕事で回す（2026-10-12。`lighthouserc.js`、`pnpm lighthouse` は手元でも同じ）。fixture の DB でトップ・ボカロPの一覧・DECO＊27 の画面を測り、アクセシビリティ・best practices・SEO が 0.9 を割ると落ちる。性能は警告だけ（入れた日に手元の fixture で 0.67〜0.81）。結果は artifact の lighthouse
  - フックや部品の単体テストは、ファイルの頭に `// @vitest-environment happy-dom` を書き、@testing-library/react で描く（2026-10-12 に入れた。ほかの単体テストは node のまま）。vitest の globals を使っていないので、testing-library はテストごとに片付けない。`afterEach(cleanup)` を必ず書く（書かずにいたら、前のテストの部品の受け口が残り、スワイプ1回で4回戻った）
  - CI の E2E だけが落ちるときは、CI と同じ fixture の DB を手元に作って再現させる: `docker compose exec -T db psql -U vocafy -d vocafy -c "create database vocafy_e2e"`、`DATABASE_URL=postgres://vocafy:vocafy@localhost:5434/vocafy_e2e pnpm exec tsx scripts/migrate.ts`、`psql` で `db/fixture.sql` を入れ、同じ DATABASE_URL と `CI=1` で `pnpm exec playwright test`。手元の DB は曲が多く、fixture（全曲が DECO＊27）でだけ起きることがある（2026-10-12、前回の続きの控えが絡む落ち方）。CI は落ちた確かめの画面の記録（error-context.md）を artifact に上げているので、推測で直す前に `gh run download` で読む

## 公開の構成

- DB は Vercel の Neon 連携で作った vocafy-db-sin-2（無料プラン・シンガポール）。DATABASE_URL などは連携が Vercel に入れている（production と preview。Sensitive は外してあり、`vercel env pull` で値が取れる）
  - 2026-10-12 に vocafy-db-sin から作り直した。通信量の上限（月 5GB）がプロジェクトごとで、前の DB が使い切りかけたため（下の「決めたこと」の Neon の項）。移し方は前の移し替えと同じで、public だけを移した（neon_auth は連携が新しい DB にも作り、Vocafy は使っていない）。接続の差し替えは、Vercel の CLI からは権限の確認で止められたので、画面の Storage → DB → Projects の行のメニュー（Remove / Update Project Connection）で行った。接頭辞を空にし、Sensitive を外す。GitHub の secrets の PROD_DATABASE_URL も差し替える。前の vocafy-db-sin は消さずに残している（どこにもつないでいない）
  - 関数のリージョンは sin1（シンガポール）で、DB と同じ場所に置く（2026-10-10）。初めは関数も DB も既定の iad1（米国東部）のままで、選んだものではなかった。利用者はほぼ日本で、Neon には東京が無いので、いちばん近いシンガポールにした。関数だけ日本に寄せると、1枚のページで DB に何回も聞くたびに太平洋を往復するので、関数と DB は必ず同じ場所にそろえる
  - 移し方: 連携で新しい DB を `vercel integration add neon -m region=sin1 --prefix SIN_` で作り、Postgres 18 の `pg_dump`・`pg_restore`（`postgres:18-alpine` の docker で。手元の pg_dump は古い）で中身を移し、両方の DB を外してから新しい DB を接頭辞無しでつなぎ直した（Vercel の API の `/v1/storage/stores/{id}/connections`。CLI に接続のコマンドが無い）。関数のリージョンはプロジェクトの `resourceConfig.functionDefaultRegions`。Neon のリージョンは後から変えられない
- `vercel project add` で作ったプロジェクトは framework が空で、ビルドは通るのに全ページが 404 になった。API で framework を nextjs にして直した
- アクセスは Vercel の Web Analytics で数える（2026-10-10 に有効にした。コードの `<Analytics />` は最初から入っていたが、プロジェクトの側が無効で記録されていなかった）。有料の機能なので CLI は本人の確認を求め、Claude からは有効にできない。サイトマップは kkweb.io の Search Console に出してある（同じ日）
- vocafy.kkweb.io の CNAME と `_vercel` の TXT は、Janify の `.env.local` の CLOUDFLARE_API_TOKEN（kkweb.io の DNS 編集のみ）で API から足した

## 分かっている問題

詳細と対処の経緯は [docs/known-issues.md](docs/known-issues.md)。ニコニコの埋め込み・iPad/iPhone の再生・Android の WebView・Sentry 関連の既知の問題はそこを先に読む。

## 検索に出ていない件

詳細は [docs/search-index-status.md](docs/search-index-status.md)。2026-11-26 の対応と、残りの登録リクエストの状況。

## 残りの作業（上から順に）

1. 本人に画面を触ってもらい、直したい点を聞く
2. 画面の組み立てをボカロらしく直す。左のメニューは浮いた板にし、トップは作り直した（下の「決めたこと」）。詳細画面の動画の置き方は、2026-10-09 の壁打ちで変えないと決めた（本人も違和感は無いとした。左に動画・右に一覧、スマホで動画を上に固定は Spotify や YouTube と同じ定番の型で、YouTube の規約で動かせる余地も少ない）。流していないときに動画の枠が真っ黒に見えるボカロPがいるのは、その人の最新の動画の表紙そのものが黒いため（x髥莏 で確かめた）
3. ニコニコの補欠の再生は 2026-10-08 に入れた。残りは iPhone での確かめ（「分かっている問題」）
4. 種の線を足す。ニコニコの伝説入りは 2026-10-09 に入れた（`scripts/lib/niconico.ts`。公式のスナップショット検索 API は鍵なしでいまも使える）。YouTube の再生数も同じ日に入れた（上の「現在地」）
5. 検索とお気に入りは 2026-10-09 に入れた
   - お気に入りはアカウントを作らず、ブラウザの localStorage に曲の情報（QueueItem）ごと残す（`src/lib/favorites.ts`）。ほかの端末とは分け合わない。ハートは再生の帯・曲の一覧・ボカロPの画面の曲に置き（曲の一覧とボカロPの画面の曲のハートは、入れていない曲ならパソコンで指を乗せた行にだけ出し、スマホでは出さない。ボカロPの画面だけ常に出していたのは直し漏れで、2026-10-10 にそろえた。お気に入りは聴きながら帯で入れるのが主で、一覧のハートは流している曲を止めずに入れておくためのもの。Spotify と同じ形。2026-10-09）、`/favorites` で押した曲からお気に入りの並びを流す（ボカロPの画面へは移らない）
   - お気に入りの曲は、お気に入りの曲の画面（`/favorites/songs`）で手で並べ替えられる（2026-10-09。`sortable-song-list.tsx`、dnd-kit）。パソコンは行のどこでも押したまま動かすとつかめ、押してすぐ離せば流れる（Spotify のパソコン版と同じ）。スマホは各行の右端の取っ手だけ（2026-10-09 に本人と決めた。行をなぞると画面が流れ、長押しでつかむ形は見て分からず iPhone の長押しの文字選択ともぶつかるため）。キーボードは取っ手で Space、矢印、Space。新しく入れた曲は先頭に入る。アカウントでは `favorite_song.position`（0008）に持つ。流している並びは、並べ替えても次に流し直すまで変わらない
   - ボカロPもお気に入りに入れられる（2026-10-09。Janify のライブラリに合わせた）。ハートはボカロPの画面の名前の横。名前とアイコンを曲とは別の鍵（`vocafy-favorite-producers`）に残す。`/favorites` は「曲」と「ボカロP」の2区画。曲は先頭の12曲だけ出し、押すとお気に入りの並びで流しながらお気に入りの曲の画面（`/favorites/songs`。ボカロPの画面と同じく左に動画、右に一覧）へ移る（2026-10-09。Janify と同じ。移らないと動画の置き場所が無く、右下の窓になる）。区画の見出しの右は「すべて表示」でなく「再生」（2026-10-09。頭から流してその画面へ移る。もうお気に入りを流しているときは止めずに移るだけ）。どちらでも行き先が同じで、「すべて表示」は移った先でもう一度押させていた。流れを止めずに全曲を眺める手段は無くなったが、自分で入れた曲は流すために開くとみた。お気に入りの並びで流しているあいだは、その曲のボカロPの画面を開いても動画はそこに出さない（並びの持ち主が `favorites`）。トップのお気に入りの棚は 2026-10-09 に外した（お気に入りの画面の中身を複製しているだけで、タブから1回で行けるため）。トップに出すなら、お気に入りのボカロPの新曲や最近聴いた曲のように、来てみないと分からないものにする
   - 残した曲の情報は古くなりうる（動画が消える・表紙が変わる）ので、ログインしていない人は、お気に入りの画面を開いたときに id から今の情報を引き直す（2026-10-09。`/api/favorites/fresh`、`favorites.ts` の useRefreshFavorites）。DB を起こさないよう1日1回まで。流せなくなった曲と台帳から消えた人は外す（ログインしている人のアカウントのお気に入りと同じ）。ログインしている人は、開くたびにアカウントの中身で置き換わるので引き直さない
   - アカウントは 2026-10-09 に入れた。Better Auth を自前で持ち、手段は Google だけ（comic-time と同じ作り。受け口をこのサイトに置くので、Google の同意画面にこのサイトの名前が出る）。ユーザーとセッションとお気に入り（favorite_song・favorite_producer）は台帳と同じ Postgres（0006）。ログインは任意で、入り口は右上（スマホは上の帯の右端、パソコンは本文の上の段の右端。Spotify・YouTube と同じ置き場所を 2026-10-09 に実物で確かめた）。ログイン中は顔写真を出し、押すと名前・設定・ログアウトのメニューが開く（`account-button.tsx`）。設定の画面のアカウントの欄は外した（右上と役目が重なるため）
     - ログインしているあいだはアカウントのお気に入りが元で、localStorage はその写し。端末で初めてログインしたときに手元のお気に入りをアカウントに足し（`account-sync.tsx`）、以降は押すたびに手元とアカウントの両方に書く。開くたびにアカウントの中身で写しを置き換える。ログアウトしたら手元の写しを消す（2026-10-12 に本人と決めた。残すと、同じ端末で別のアカウントでログインしたときに、前の人のお気に入りが新しいアカウントに足された）。アカウントの中身を取りに行っているあいだにハートを押したら、届いた中身で手元を置き換えない（置き換えると押したハートが外れて見えた）。2026-10-12 に本番で、初めてログインした端末への写し・押した分のアカウントへの書き込み・取りに行っているあいだに押したハートが残ること・ログアウトで手元が消えることを確かめた
     - **ログインしたことのある端末だけがセッションを聞きに行く**（localStorage の `vocafy-signed-in`）。全員が聞きに行くと、ログインしていない人でも画面を開くたびに関数が1回動く
     - 鍵は Vercel の production に BETTER_AUTH_SECRET・BETTER_AUTH_URL・GOOGLE_CLIENT_ID・GOOGLE_CLIENT_SECRET。手元は `.env.local`（BETTER_AUTH_URL は http://localhost:3100）。Google の OAuth クライアントは Google Cloud の vocafy プロジェクトの vocafy-web。リダイレクト先は本番と localhost:3100 の `/api/auth/callback/google`
     - 鍵が無い環境（CI など）でもビルドは通り、お気に入りの API はログインしていない扱いになる
6. ラジオ（押した曲から関連曲を流し続ける再生）は 2026-10-09 に入れた。再生の帯の電波のボタンで、いまの曲を止めずにラジオに切り替え、ラジオの画面（`/radio/曲の id`、`radio-player.tsx`）へ移る。画面は一覧の再生用の画面と同じ形で、題は「◯◯のラジオ」、一覧は元の曲とその関連曲。並びが残り1曲まで来たら、いまの曲の関連曲のうちまだ並びに無いものを後ろに足し、画面の一覧も下に伸びる（YouTube のミックスと同じ。`player-provider.tsx` の context が radio）。もう一度押すとやめる。ラジオで次の曲へ進んでいたら、いまの曲のボカロPの曲の並びにしてその曲から続け、まだ始めた曲のままなら始める前の並びに戻す。ラジオの画面にいたら、その並びの持ち主の画面へ移る
   - やめたときに、進んでいても始める前の並びへ戻していたのを、いまの曲のボカロPの並びに変えた（2026-10-10 に本人と決めた）。戻すと、いまの曲が終わるまで、その曲の載っていない元の持ち主の画面に動画を大きく出すことになり、画面と曲が食い違った。お気に入りや一覧から始めたラジオをやめても、その並びには戻らない。ラジオの画面の外でやめたときは画面を移らず、その人の曲を `/api/producer-queue/[producer]`（開かれたときに作り置き）から取って並びにする
   - 最初は画面を持たず、始めた画面を持ち主にしていた。何をする機能か画面から分からず、持ち主の特別扱いから右下の窓に飛ぶ不具合も出たので、本人と画面を持たせると決めた（2026-10-09）。最後の曲で一覧を差し替える案は、流してきた曲が消えて元が分からなくなるので、後ろに足す形にした
   - 関連曲は VocaDB の `/api/songs/{id}/related`（「好きな人が好きな曲」「タグが近い曲」「同じ作者」を12曲ずつ）を、サーバーの `/api/related/[id]` で聞き、このサイトで流せる曲に絞って返す。1曲ずつ順に混ぜて、同じ作者ばかり続かないようにした。VocaDB の返事は1週間、こちらの返事は CDN に1日置く
   - ラジオの画面もサーバーでは元の曲だけを引き、関連曲は開いてからブラウザが `/api/related` で取る。届くまでは元の曲の下に仮の行を出す（2026-10-09）。VocaDB の関連曲は初めての曲だと2〜8秒かかり、画面がそれを待つと切り替えが5〜7秒止まり、前の画面に動画を出し続ける3秒（HOLD_SLOT）が切れて右下の窓に一度飛んでいた
   - 最初は YouTube の自動再生のように「並びの最後のあとに関連曲」と考えたが、ループが全体か1曲だけで並びが終わらないので、Spotify のラジオの形にした
7. Neon の通信量のうち、サイトが動いているあいだに出ていく分を測る（2026-10-12 に DB を作り直したときの残り）。ビルドの分は1回 約 10MB と測ったが（2026-11-19 からはボカロPと歌声の画面をビルドで作るので、約 46MB）、配備のあとに作り直すページや API の分は測っていない。数日たったら vocafy-db-sin-2 の使用量を見て、配備の回数×ビルドの分を引いた残りがそれにあたる。月 5GB に届きそうなら、ビルドの分を減らすか、配備をまたいで残るデータのキャッシュを考える

## 決めたこと

詳細は [docs/decisions.md](docs/decisions.md)。並べ方・対象・収録・再生・線・トップ・年や歌声の画面・英語対応など、機能を変える前に読む。

## 守りの前提

何を守り、だれを攻め手と見て、何を受け入れているかは [docs/SECURITY.md](docs/SECURITY.md)。ログイン・権限・受け口・AI に渡すものを変える前と、安全の見直しの前に読む。

## 見た目

詳細は [docs/design.md](docs/design.md)。色・動き・ボタン・板・アイコン・歌声の絵など、見た目を変える前に読む。

## Janify から引き継いだもの

プレイヤー（`src/components/player/`）、詳細画面の動画の置き場所（`player-stage.tsx`）、テーマ、スワイプで戻る、キーボード操作は Janify のまま。YouTube の規約まわり（200×200 以上で常に見せる、上に何も重ねない）の考え方も同じ。経緯は Janify の CLAUDE.md にある。

プレイヤーは役目ごとにファイルを分けた（2026-10-10）。並びと再生とラジオは `player-provider.tsx`、型は `player-types.ts`、音量・ループ・ランダムの保存は `player-storage.ts`、流す順は `play-order.ts`、並びと流す順の計算は `queue-state.ts`、状態だけで決まる分かれ道（持ち主の判定・ラジオをやめたとき・ニコニコの曲を飛ばすか・曲が終わったとき）は `player-rules.ts`（2026-10-11。どちらもテストがある）、置き場所を待つ・持ち続ける処理は `use-slot.ts`、動画の枠を置き場所と右下の窓に合わせて移す処理は `use-frame-layout.ts`、右下の窓の帯は `dock-strip.tsx`、曲の切り替えと一時停止で音量を絞る処理は `fade.ts`、再生位置の補いと表示は `playback-time.ts`、スリープタイマーは `use-sleep-timer.ts`、開き直し用の控えの書き込みは `use-resume-writer.ts`、ラジオの並びを関連曲で伸ばす処理は `use-radio-extension.ts`。プレイヤーを作る・使い回す・隠す（parked）・壊す処理と、音量を絞ってから曲を替える・止める処理と、iPad・iPhone の Safari への回避策3つ（空の YouTube のプレイヤーを先に作る・隠したプレイヤーに許しを付ける・ニコニコの埋め込みの先読み。互いに前提にし合う）は `use-engines.ts`（2026-10-12 に player-provider.tsx から分けた。provider は並びと画面の状態を持ち、プレイヤーの知らせは handlersRef で受け取る）。再生位置は usePlayer とは別の入れ物（usePlaybackTime）で配る（2026-10-12。同じ入れ物だと、流しているあいだ 0.5 秒ごとに曲の行まで描き直していた）。動画を大きく出す4つの画面の左の列は `src/components/stage-layout.tsx`。localStorage の並びは `src/lib/local-list.ts`、入・切の設定は `src/lib/local-flag.ts` から作る（2026-10-11）。Janify の同じ部分は1つのファイルのままなので、Janify から直しを移すときは、この対応で場所を探す。

モジュールの変数に置いた「タブに1つ」の状態は、次のものだけ（2026-10-12 に洗った）。増やすときはここに足し、書き換える入口をそのファイルの関数に閉じる。テストでは `vi.resetModules()` で読み込み直さないと前のテストの値が残る。

- `src/lib/navigation-state.ts`: 戻る先の数・置き換えで移る先・移動中の印。書き換えるのは `i18n/navigation.tsx` と NavigationDepth だけ
- `src/lib/favorites.ts`: ログインしているか（AccountSync が書く）と、押した回数（取りに行っているあいだに押されたかを見る）
- `src/components/player/keep-awake.ts`: 音の出口（AudioContext）
- `src/components/player/youtube.ts`: YouTube の仕組み（iframe_api）の読み込み。失敗したら消して、次に読み直す
- `src/lib/search-index.ts`・`search-view.tsx`: 検索の索引の1段目と2段目の読み込み。失敗したら消す
- `src/components/ambient-colors.ts`: 画面の上部の背景の2色（Vocafy Visualizer に送る）
- `src/lib/db.ts`: サーバーの DB の接続の入れ物
- `src/components/player/pv-choice.ts`: ニコニコの PV に差し替えた並びの使い回し（元の配列ごと。WeakMap なので片付けは要らない）

Janify で直したことは、手で移す。共通部分の切り出しは、両方の形が落ち着いてから考える。
