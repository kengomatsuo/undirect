---
title: "広告の×を押したのに別タブが開く。偽の閉じるボタンを3つの型で再現する（Safari / WebKit）"
emoji: "❎"
type: "tech"
topics: ["javascript", "security", "safari", "ios", "frontend"]
published: false
---

漫画を読んでいたら画面の下に広告が出て、隅の小さな×を押した。広告は消えたのに、新しいタブでカジノのページが開いている。

こういう経験は珍しくないようで、広告ブロッカーの App Store レビューには、閉じようとして押すと別のタブが開くという不満が何年も前から並んでいます。私がこの手口を見たのは、広告収入で運営されている無料の漫画、アニメ、動画のサイトです。権利関係の怪しいサイトも含まれていて、調査のために開きました。そういうサイトを開かなければ遭わないのは、そのとおりです。ただ、仕組みは普通の HTML と JavaScript で、同じ広告タグを貼ればどのサイトでも動きます。

指が太くて押し間違えたのだと思っていたなら、そうとは限りません。×を正確に押せたからこそ開く作りがあります。

この記事では、×を押すと広告が開いてしまう作りをまとめて「偽の閉じるボタン」と呼びます。実際に配信されていた広告タグを読んだ結果をもとに、その作りを3つの型に分けて、最小のコードで再現します。そのあとで、利用者として見分ける手がかりと避け方、自分のサイトに貼った広告にこれをやらせない方法、止める側が何を基準にすればいいかを書きます。

:::message
**検証環境と筆者の立場**

- 「手元の WebKit」と書いた結果は、Playwright 1.64 に同梱の WebKit（バージョン表記は 26.6）をヘッドレスで、iPhone 15 のデバイスプロファイルで動かしたものです。この WebKit はポップアップブロックが無効で、読み込み直後の `window.open` もそのまま開きます。確かめられたのは、タップがどの要素に届き、何が呼ばれ、どこが開くかまでです。再現コードが Safari のポップアップブロックを通ることまでは確かめていません。
- 「シミュレータ」と書いた結果は、iOS シミュレータの Safari で実際のサイトを開いて見たものです。実機の iPhone で計測した結果はありません。
- サイト名と広告ネットワーク名は書かず、手口の形だけを扱います。再現コードの飛び先は、予約済みのトップレベルドメイン `.example` にしてあります。手元で動きを確かめるためのコードで、公開サイトに置くためのものではありません。
- 私はこの手口を止める Safari 拡張を個人で作っています。後半の「止める側」の節はその実装の話です。拡張の名前とリンクは、記事の最後に1か所だけ置きます。
:::

## なぜポップアップブロックを通り抜けるのか

Safari の設定には「ポップアップブロック」があり、たいていオンになっています。それでも開くのは、ブロックするかどうかが「ユーザーの操作から始まったか」で決まるからです。

```js
// 読み込み直後に勝手に開く。ポップアップブロックが止めるのはこちら
window.open("https://ad.example/");

// タップの処理の中で開く。本人が開いたものとして通る
closeButton.addEventListener("click", () => {
  window.open("https://ad.example/");
});
```

ブラウザはタップやクリックの直後だけ、ページに「いまユーザーが操作した」という印を与えます。HTML の仕様で transient activation と呼ばれているものです。この印がある間に呼ばれた `window.open` は、ポップアップブロックの対象になりません。印は時間がたつと消え、仕様ではポップアップを1つ開いた時点でも使い切られます。

広告のコードは、この印を自分で作ることができません。だから仕掛けはどれも、本物のタップを待って、それに乗る形になります。待つ場所として×は都合がよく、広告を出しさえすれば、利用者のほうから押しに来てくれます。シミュレータの Safari でも、実際のサイトでタップのあとに広告のタブが開くのを見ています。

Chrome は 2018 年から、再生ボタンや閉じるボタンのようなサイトの操作部品に見せかけたリンクや、クリックをすべて受け止める透明なオーバーレイを「abusive experiences」と呼び、こうした体験があると判定したサイトには新しいタブやウィンドウを開かせない対策を入れています（[Chromium Blog、2017年11月](https://blog.chromium.org/2017/11/expanding-user-protections-on-web.html)）。Safari に同じ仕組みがあるかどうかは、私は確認できていません。この記事で扱うのは、Safari と WebKit で見た範囲です。

## 型1：×に開く処理が付いている

いちばん単純な型です。×の見た目をした要素に、閉じる処理ではなく開く処理が付いています。

```html:type1.html
<div class="ad">
  今週末の航空券がお得です
  <div class="x" role="button" aria-label="閉じる">×</div>
</div>

<script>
  const ad = document.querySelector(".ad");
  ad.querySelector(".x").addEventListener("click", () => {
    window.open("https://ad.example/", "_blank"); // 先に開く
    ad.remove();                                   // それから消える
  });
</script>
```

`role="button"` も `aria-label="閉じる"` も付いているので、スクリーンリーダーで読んでも閉じるボタンです。押すと新しいタブが開き、そのあとでバナーも消えます。

バナーが本当に消えるところが、この型のたちの悪いところです。元のタブに戻ると広告はなくなっているので、利用者は「閉じるのには成功したが、ついでに何か触ってしまった」と受け取ります。

×が広告の画像に描き込まれていて、バナー全体が1つのリンクになっている、もっと単純な形もあります。偽の×と聞いて多くの人が思い浮かべるのはこのあたりでしょう。ただ、私が読んだタグの主力は次の2つでした。

## 型2：×は本物だが、手前に透明な板がある

×を押すと別タブが開き、戻ってすぐもう一度押すと今度は閉じる。この挙動なら型2です。×そのものには細工がなく、タップが×に届いていません。

```text
z-index 2147483647   透明な <form target="_blank">   ← タップはここで止まる
z-index 100          広告バナーと ×                  ← 届かない
z-index auto         記事の本文
```

2147483647 は 32 ビット符号付き整数の最大値で、主要なブラウザが `z-index` として扱える上限です。

```html:type2.html
<form action="https://ad.example/" target="_blank"
      style="position:fixed; inset:0; z-index:2147483647; margin:0; opacity:0">
  <input type="submit" value="" style="width:100%; height:100%; opacity:0">
</form>

<script>
  const form = document.querySelector("form");
  // その場で外すと送信が取り消されるので、少し遅らせて消す
  form.addEventListener("submit", () => setTimeout(() => form.remove(), 50));
</script>
```

画面いっぱいに広げた透明なフォームで、中身は同じ大きさの送信ボタンが1つだけです。画面のどこを押しても送信ボタンを押したことになり、`target="_blank"` なので新しいタブで `action` の URL が開きます。

```mermaid
sequenceDiagram
    participant U as 指
    participant F as 透明なフォーム
    participant X as 本物の×
    participant B as ブラウザ
    U->>F: ×の位置をタップ
    Note over X: タップは届かない
    F->>B: 送信（target="_blank"）
    B-->>U: 新しいタブで広告を表示
    F->>F: 50ms後に自分を消す
    U->>X: 戻ってもう一度タップ
    X-->>U: 今度は閉じる
```

手元の WebKit では、一度目のタップで新しいタブが1つ開き、下に置いた本物の×のハンドラは呼ばれませんでした。二度目のタップで初めて×が動きます。

この型は、開く動作に JavaScript を使っていません。開いているのはフォームの送信で、上のスクリプトは後片付けをしているだけです。`window.open` を一度も呼ばないので、`window.open` を差し替えて見張る対策には引っかかりません。

透明な板はスクロールも邪魔しません。指のスワイプは通るので、読んでいる間は板があることに気づけず、押した瞬間にだけ正体が出ます。

実物のタグには、この形を作る関数がそのまま入っていました。`position: fixed`、幅と高さが 100%、`z-index: 1000` の透明な `form` に送信用の `input` が1つという構成です。

フォームを使わない変種もあります。ある動画サイトのインラインスクリプトは、中身が空の `div` をページ全体に敷いていました。

```js:type2-veil.js
function lay() {
  if (document.getElementById("veil")) return;
  const veil = document.createElement("div");
  veil.id = "veil";
  veil.style.cssText = "position:fixed;inset:0;z-index:999999;opacity:0.01";
  veil.onclick = () => {
    window.open("https://ad.example/");
    veil.remove();
  };
  document.body.append(veil);
}

lay();
setInterval(lay, 2000); // 押されて消えても、誰かに消されても、遅くとも2秒後には敷き直す
```

`opacity: 0.01`、`z-index: 999999`、2秒ごとの敷き直しは、どれも実物にあった数字です。この変種では、戻って2秒もすれば板がもう戻っているので、何度押しても開きます。`opacity: 0` にしない理由はコードからは読み取れませんでした。完全に透明な要素を探す検出を避けるためかもしれません。

## 型3：×も本物で板もない。document が先に拾っている

3つ目は、画面の上に何も足しません。`document` にキャプチャフェーズのリスナーを1つ付けます。

```js:type3.js
document.addEventListener("click", (e) => {
  if (!e.isTrusted) return; // 自分で起こしたクリックには反応しない
  const a = document.createElement("a");
  a.href = "https://ad.example/";
  a.target = "_blank";
  document.body.append(a);
  a.click();
  a.remove();
}, true); // true がキャプチャフェーズの指定
```

キャプチャフェーズのリスナーは、イベントが×に届く前に `document` の側で走ります。×のハンドラが `stopPropagation()` を呼んでいても、先に走っているので止められません。×のハンドラもそのあとで普通に動くので、バナーは閉じ、広告のタブも開きます。手元の WebKit でも、1回のタップで両方が起きました。

`window.open` を呼ばずに、その場で作ったリンクを `click()` しているのには理由があります。ポップアップ対策としてよくあるのが `window.open` を差し替える方法で、リンクのクリックならそれに引っかかりません。実物にも、`target="_blank"` の `a` を作って自分のハンドラからクリックする関数がありました。

`window.open` を使う場合にも抜け道があります。

```js:type3-iframe.js
document.addEventListener("click", (e) => {
  if (!e.isTrusted) return;
  const frame = document.createElement("iframe");
  frame.style.display = "none";
  document.body.append(frame);
  frame.contentWindow.open("https://ad.example/", "_blank");
}, true);
```

作ったばかりの `iframe` は自分専用の `window` を持っていて、その `open` は誰にも差し替えられていません。親ページの `window.open` を差し替えて呼び出しを数えておき、このコードを手元の WebKit で動かすと、数は 0 のままタブが開きました。これも実物で使われていた手です。

別のネットワークのタグは難読化されていましたが、文字列テーブルに `isNotAnchorOrJSLink` という名前が残っていました。押されたものが `a` 要素でも、JavaScript で動くリンクでもないときに発動する、という条件に読めます。狙われているのは、リンクではないのに利用者が自分から押しに来るものです。×はその代表です。

ここまでの3つを並べます。

| | ×の正体 | 仕掛けのある場所 | 一度目のタップで起きること |
| --- | --- | --- | --- |
| 型1 開く処理つき | 開く処理が付いた要素 | ×そのもの | 広告が開き、バナーも消える |
| 型2 透明な板 | 本物。ただしタップが届かない | ×の手前の透明な層 | 広告だけが開く。すぐ押し直すと×が動く |
| 型3 先回り | 本物 | `document` のリスナー | 広告が開き、バナーも消える |

## 実物のタグは全部入り

実際に配信されていたタグは、型のどれか1つを選んでいるわけではありません。私が読んだものは 70KB あり、中にブラウザのフィンガープリントを取るライブラリが丸ごと入っていました。配信方式の名前がソースに残っていて、`POP_UP`、`POP_UNDER`（いま見ているページの裏に開き、あとで気づかせる方式）、`NEW_TAB_FOCUS`、`NEW_TAB_REPLACE`、`POP_IN_PAGE` のほか、広告ブロッカーを検知したときの代替手段がいくつかと、戻るボタンでのリダイレクトがありました。

フックしているイベントは `click`、`mouseup`、`mousemove`、`mouseout`、`touchstart`、`touchend`、`popstate`、`beforeunload`、`focus`、`message` です。型2の板も型3の先回りも、1つのタグが状況に応じて使い分けます。別のネットワークには、押した瞬間（`mousedown`）にリンクの `href` を広告の URL に書き換え、離したあとで元に戻す方式もありました。

読み込まれ方も手が込んでいます。あるサイトでは、ページのインラインスクリプトが本物の `pointerdown` か `keydown` を待ち、サーバーが決めた待ち時間を置いてから「出してよいか」をサーバーに問い合わせ、許可が返ったときにだけタグを `head` に足していました。ページを開いてすぐには何も起きず、しばらく読んだあとのタップで急に開くのはこのためです。

このサイトは、作品を読むページと再生するページではタグを読み込まない作りにしていました。ところが、ほかのページで読み込まれたタグは、SPA の画面遷移のあとも `document` へのフックを持ったまま残ります。サイトのスクリプトには、そのせいで広告が出続けたこと、`window.open` を差し替えても止まらなかったことが、開発者自身のコメントとして残っていました。載せた本人にも止められなかったことになります。

後日このサイトは、問い合わせ先を自分のサブドメインに移しました。ページが読み込む 26 個のスクリプトのどれにも広告のコードはなく、配信元は実行時に決まります。サイトが検出しようとしている拡張機能の一覧を返す API もありました。調べられることへの備えもあり、ヘッドレスブラウザで開くと別のページへ飛ばされます。

少なくともこのサイトでは、配信の仕組みをサイト自身が組んでいました。広告ネットワークが勝手にやっていること、とは言えない作りです。

## タブが開くだけでは終わらない

同じタブのまま飛ばす配信方式があります。`location.href` を書き換えるだけです。上のサイトで拡張を動かしていた Safari の記録では、入口のボタンを押したタップが3回横取りされ、連れて行かれた4つの行き先のうち2つは、新しいタブではなく同じタブでの移動でした。この場合、閉じるべき広告のタブはなく、読んでいたページそのものが広告に置き換わります。ページ本体で動くスクリプトなら、同じタブの遷移はタップがなくてもできます。それでもタグはタップを待っていました。タップの直後なら、利用者には自分が押したもので移動したように見えるからでしょう。

元のタブを書き換える手もあります。リバースタブナビングと呼ばれる手口で、開いた広告ページの側に `window.opener.location.href = url` というコードがありました。広告のタブを閉じて戻ると、読んでいたはずのページが別のサイトになっています。`target="_blank"` のリンクやフォームで開いたタブでは、`rel="opener"` を付けない限り `window.opener` は `null` です。手元の WebKit でも、何も付けないリンクとフォームでは `null`、`window.open` では元のタブが取れました。実際のサイトを手元の WebKit で開いたときは毎回ではなく、3回に1回ほど、タップの20秒ほどあとに起きています。

最後が戻るボタンです。広告ページは、広告主へ転送する直前に履歴を2つ積んでいました。読んだコードを要約するとこうなります。

```js
// 広告ページが、広告主へ転送する直前にやること
// /zone/12345 は、同じ広告サーバーにある別の広告枠の URL
const trap = "https://" + location.host + "/zone/12345";
history.pushState(null, document.title, trap);
history.pushState(null, document.title, trap);
location.href = "https://advertiser.example/";
```

戻るボタンを押すと、積まれた URL が読み込まれ、そこからまた別の広告主へ転送されます。そのページも自分の履歴を積むので、押すたびに罠が補充されます。

WebKit には、ユーザーの操作なしで積まれた履歴を戻るボタンで飛ばす対策が入っています（[bug 241885](https://bugs.webkit.org/show_bug.cgi?id=241885)）。シミュレータの Safari では、一度も触っていないページが積んだ履歴は飛ばされ、ページを一度押したあとでは罠が働きました。iPhone でこの罠にかかるのは、広告のタブの中を触ったあとだと考えています。

:::details 手元の WebKit での挙動（Safari とは違う）
ヘッドレスの WebKit ではこの対策が働かず、誰も触っていないページが積んだ履歴でも戻るボタンが罠にかかりました。広告のタブを触らずに試した4回とも、戻るボタンを3回押して着いたのは、毎回別の広告主のページです。VPN の申込みページ、ベッティングサイト、通販サイトなどでした。上の要約コードを手元のページに置いても、同じように前のページへ戻れなくなります。
:::

## 見分ける手がかりと避け方

見た目で見分ける方法はありません。3つの型はどれも、画面に出ているものが本物の閉じるボタンと同じだからです。手がかりになるのは挙動だけです。

- ×を押すと別タブが開き、戻ってすぐ同じ場所を押すと今度は閉じる。型2です。板を敷き直す変種では、何度押しても開きます。
- ×に限らず、ページのどこを押しても開く。型2か型3で、押した場所は関係がありません。×を狙う精度を上げても結果は同じです。
- バナーはちゃんと閉じたのに、別タブも開いている。型1か型3です。

利用者の側でできることは多くありません。

1. **開いてしまったタブは、中を触らずにタブごと閉じる。** 中を触ると、前の節で書いた戻るボタンの罠が有効になります。触ったかどうかは自分では分かりにくいので、戻るボタンには頼りません。ページの中に「閉じる」や「OK」が表示されていても、押すのはタブ一覧の×です。
2. **記事のページならリーダー表示で読む。** 本文だけが別の画面に描き直されるので、バナーも板も出てきません。漫画のビューアや動画のページのように、リーダー表示が使えないページでは役に立ちません。
3. **型1なら、バナーを「気をそらす項目を非表示」（iOS 18 以降）で隠せば、×を押す機会がなくなる。** ただし広告を消すための機能ではないので、入れ替わる広告はまた出ます。型2の板や型3のリスナーはページに残ります。
4. **ポップアップブロックはオンのままにする。** この記事の手口には効きませんが、タップなしで開く古典的なポップアップは今も止めています。
5. **コンテンツブロッカーは効く場合と効かない場合がある。** 配信元のホストがリストに載っていれば、読み込みごと止まります。ローダーが HTML に `script` タグで直書きされていたサイトでは、そのホスト1つを止めるだけで全部止まりました。問い合わせをサイト自身のサブドメインで受け、配信元を実行時に決める作りだと、リストは後追いになります。

## 自分のサイトの広告にこれをやらせない

サイトを運営する側の話です。広告タグを `<script>` でページに直接貼ると、そのコードはページと同じ権限で動きます。画面全体に板を敷くことも、`document` にリスナーを付けることも、`location` を書き換えることもできます。ここまでの3つの型は、すべてこの前提に立っています。

別オリジンの `iframe` に入れると、画面全体に板を敷くことも、親ページの `document` にリスナーを付けることもできなくなります。ただし、枠の中のタップを使ってタブを開くことと、親ページを別の場所へ飛ばすことはまだできます。これを止めるのが `sandbox` 属性です。

```html
<iframe src="https://ads.example/slot.html"
        sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"></iframe>
```

枠の中のボタンから `window.open` と `top.location.href` の書き換えを試すページを作って、手元の WebKit で比べました。どの行も、枠の中を実際にタップしたときの結果です。

| `sandbox` 属性 | `window.open` | `top.location.href` の書き換え |
| --- | --- | --- |
| 属性なし | タブが開く | 親ページが飛ぶ |
| `allow-scripts` | `null` が返り、開かない | `SecurityError` |
| `allow-scripts allow-popups` | タブが開く | `SecurityError` |
| `allow-scripts allow-popups allow-popups-to-escape-sandbox` | タブが開く | `SecurityError` |

広告は押されたら広告主のページを開くものなので、`allow-popups` は外せません。`allow-popups-to-escape-sandbox` を付けないと、開いた広告主のページにも同じ制限が引き継がれて、まともに動かなくなります。`allow-top-navigation` の類いは付けません。開いたタブの側から `opener.top.location` で親ページを書き換える試みは、属性なしの行も含めて `SecurityError` になりました。こちらは `sandbox` ではなくブラウザ側の制限です。

これで、枠の外に板を敷くことと、親ページを飛ばすことは防げます。枠の中の×が偽物である可能性は残りますが、被害は枠の中のタップに限られます。なお `allow-same-origin` がない枠の中では Cookie もストレージも使えないので、動かなくなる広告タグもあります。

もっとも、ポップアンダーを売りにするタグはページ本体で動く前提で作られているので、`iframe` に入れると仕事をしません。いちばん確実なのは、この種のタグを貼らないことです。

自前のバナーやモーダルに閉じるボタンを付けるなら、`<button type="button">` にして、閉じる以外の処理を付けないでください。型1が示すとおり、見た目や `role` では本物と偽物を区別できません。違いはハンドラの中身だけです。

## 止める側は何を基準にするか

ここからは、私が作っている Safari 拡張で、この手口を止めようとしたときの話です。最初に試した3つの基準は、どれも通用しませんでした。

1つ目は、本物のタップがあったかどうかです。最初の版は、利用者がリンクやボタンを押した直後なら `window.open` を許していました。相手は本物のタップを待って乗るのですから、欲しがっているものをそのまま渡す設計でした。

2つ目は、ページ自身のコードが呼んだかどうかです。スタックトレースのいちばん近い呼び出し元がそのサイトのスクリプトなら許す、としました。広告ネットワークという「よそ者」だけを締め出すつもりでした。前に書いたとおり、広告を出すかどうかの問い合わせを自分のサブドメインで受け、配信元を実行時に決めるサイトが現れて、この基準も意味を失いました。

3つ目は、ウィンドウにサイズの指定があるかどうかです。サイズを指定するのは `window.open(url, "_blank", "width=500,height=620")` のようなサインインや共有の小さなウィンドウくらいで、広告は普通のタブで開くだろう、と考えました。iPhone ではサイズを指定してもタブで開くので、サイズは呼び出し側の意図を読む手がかりとしてだけ使いました。ところが `width=800,height=600` を指定し、前面に出るまで 300ms ごとに `focus()` を呼び続ける広告が出てきました。

最後に残ったのは、押したものが指していた先と、実際に開こうとしている先を比べる方法です。

```js:press-vs-destination.js
const TAP_MS = 1500; // タップが原因とみなす時間
let press = { at: -Infinity, host: "" };

function hostOf(url) {
  try {
    return new URL(url, document.baseURI).hostname;
  } catch {
    return "";
  }
}

// 押した瞬間に、その要素が本来どこへ行くものかを控える
addEventListener("pointerdown", (e) => {
  if (!e.isTrusted) return;
  const link = e.target.closest("a[href], area[href]");
  const form = e.target.closest("form[action]");
  // form.action は name="action" の子要素に隠されることがあるので、属性から読む
  const url = link?.href ?? form?.getAttribute("action") ?? "";
  press = { at: performance.now(), host: url ? hostOf(url) : "" };
}, true);

const nativeOpen = window.open;
window.open = function (url, ...rest) {
  const host = hostOf(url);
  const crossSite = host !== "" && host !== location.hostname;
  const justPressed = performance.now() - press.at <= TAP_MS;
  if (crossSite && justPressed && host !== press.host) {
    console.warn("押した先と違うサイトが開こうとしました:", host);
    return null;
  }
  return nativeOpen.call(this, url, ...rest);
};
```

×には行き先がありません。`a` でも `form` でもないので、控えられる行き先は空です。その直後に別サイトのタブが開こうとしたら、タップが横取りされたと判断できます。型1の再現ページにこのコードを先に読み込ませて手元の WebKit で開くと、バナーは消え、タブは開きませんでした。リンクを押したときに `window.open` で同じ行き先を開くページは、そのまま開きます。

この基準で止められるのは、型1と型3、それに型2のうち `div` を敷く変種です。ただし上のコードは `window.open` しか見ていないので、型3を止めるには、このあと書く差し替えが要ります。フォームを使う型2は、押したもの（透明なフォーム）自身が広告の行き先を持っているので、控えた先と開く先が一致してしまいます。こちらは押した場所に何があるかで判定します。このあとの「透明な板を見つける」で書きます。

上のコードは考え方を見せるための簡略版で、実用にするには足すものがあります。

- サイトの比較は、ホスト名の完全一致ではなく登録可能ドメイン（eTLD+1）で行います。`www.example.com` のページが `cdn.example.com` のスクリプトを使うのは普通だからです。
- ページと同じ world で、ページのどのスクリプトよりも先に動かす必要があります。拡張機能のコンテンツスクリプトは既定では別の world で動くので、そこで `window.open` を差し替えてもページからは見えません。差し替えた `open` をページ側に戻されない手当ても要ります。
- `window.open` だけでは足りません。型3で見たとおり、`HTMLElement.prototype.click`、`HTMLFormElement.prototype.submit`、`dispatchEvent` にも同じ判定を入れます。
- `iframe` の中の `window` も差し替えます。型3の変種は挿入した直後に同期で `open` を呼ぶので、`MutationObserver` では間に合いません。`appendChild` などの挿入メソッドと `contentWindow` のゲッターを包み、子の `window` ができた直後に手を入れます。
- `about:blank` を開いてから中身の URL を書き換える手は、この判定を通り抜けます。開かれたタブの最初の遷移も、開いた側のタブのタップと突き合わせます。
- タップから 1.5 秒を超えて待ってから開く相手は取りこぼします。時間の幅を広げると、今度は正当な遷移を止めやすくなります。
- `window.location` は差し替えられません。Safari 26.2 以降なら [Navigation API](https://web.dev/blog/baseline-navigation-api) の `navigate` イベントでページが始めた遷移を拾えますが、それより前の Safari にはありません。そこで、拡張機能のバックグラウンド側で `webNavigation.onBeforeNavigate` とタップの記録を突き合わせます。横取りと判断したらタブを前のページに戻し、その行き先をブロックのルールに加えます。
- サインインと決済は通します。行き先の URL が元のページへの戻り先（`redirect_uri` など）を持っていれば、帰ってくるつもりのある遷移です。新しいタブの場合は、サイズ指定と戻り先の両方がそろったときだけ通します。共有のウィンドウは、共有するページ自身の URL を運んでいるのでここを通ります。

最後の条件は、広告の側が戻り先のパラメータを付ければ破れます。いたちごっこの一手にすぎません。逆に、戻り先を持たない正当なウィンドウはここで止まるので、利用者が行き先ごとに許可と拒否を決められるようにしてあります。

```mermaid
flowchart TD
    A["タップ：押した要素の行き先を控える"] --> B{"タップから1.5秒以内に別サイトへの遷移が始まった"}
    B -- いいえ --> P["通す"]
    B -- はい --> R{"利用者が決めたルール"}
    R -- 許可 --> P
    R -- 拒否 --> S["止める（タップの横取り）"]
    R -- なし --> C{"押した要素の行き先と同じサイト"}
    C -- はい --> P
    C -- いいえ --> D{"開き方"}
    D -- 同じタブ --> E{"URLが元のページへの戻り先を持つ"}
    D -- 新しいタブ --> F{"サイズ指定があり、戻り先も持つ"}
    E -- はい --> P
    F -- はい --> P
    E -- いいえ --> S
    F -- いいえ --> S
```

### 透明な板を見つける

型2は、押された座標にある要素を調べれば見つかります。

```js:tap-catcher.js
const COVERAGE = 0.55; // 画面の55%以上を覆っていれば「面」とみなす（経験的に決めた値）

function coverage(el) {
  const r = el.getBoundingClientRect();
  const w = Math.min(r.right, innerWidth) - Math.max(r.left, 0);
  const h = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
  return w > 0 && h > 0 ? (w * h) / (innerWidth * innerHeight) : 0;
}

function paintsNothing(el) {
  const s = getComputedStyle(el);
  if (parseFloat(s.opacity) < 0.05) return true;
  if (s.backgroundImage !== "none") return false;
  // 透明な背景色の計算値は rgba(0, 0, 0, 0)。color() などの形式はここでは見ていない
  const alpha = /^rgba\(.*,\s*([\d.]+)\)$/.exec(s.backgroundColor);
  return alpha !== null && parseFloat(alpha[1]) < 0.05;
}

function floatsAbove(el) {
  const s = getComputedStyle(el);
  // 1000 は実物のフォームの z-index
  return (s.position === "fixed" || s.position === "absolute") && parseInt(s.zIndex, 10) >= 1000;
}

function tapCatcherAt(x, y) {
  const hit = document.elementFromPoint(x, y);
  if (!hit) return null;
  const blank = hit.closest('form[target="_blank"], a[target="_blank"]');
  const node = blank ?? hit;
  if (node === document.body || node === document.documentElement) return null;
  if (coverage(node) < COVERAGE || !paintsNothing(node)) return null;
  const emptyAndHidden =
    node.childElementCount === 0 &&
    node.textContent.trim() === "" &&
    parseFloat(getComputedStyle(node).opacity) < 0.05 &&
    floatsAbove(node);
  return blank || emptyAndHidden ? node : null;
}
```

画面の大半を覆い、何も描かず、しかも `target="_blank"` のフォームかリンクなら、それだけでクロと判断できます。中身が空で、自分の `opacity` で姿を消して浮いている層も、押される以外の用途がありません。手元の WebKit では、上の関数は型2のフォームと `opacity: 0.01` の `div` の両方を返し、普通のモーダルでは `null` を返しました。

判断に迷うのは、背景が透明なだけの空の層です。モーダルの外側を押すと閉じる正当な実装が、同じ形をしています。正当なバックドロップは、背景色が透明なだけで `opacity` は 1 のままです。その手前にモーダル本体も描かれています。この形は、そのページが一度でも横取りをやったあとでだけ疑うことにしました。

`pointerdown` で板を取り除くと、そのタップの `click` も一緒に消えます。利用者から見ると「押したのに何も起きない」になり、止めた意味が半分なくなります。そこで、`pointerdown` から 350ms 待ってもブラウザから `click` が来なければ、同じ座標の下にある要素へ `click()` を送り直すことにしました。板だけが消えて、×は一度目のタップで閉じます。送り直した `click` は `isTrusted` が `false` なので、型3の再現コードのようにそれを確かめるハンドラは反応しません。

### 無害なそっくりさん

押した先と開いた先を比べていると、悪意のない書き換えも引っかかります。手元の WebKit で見たかぎり、ある大手検索エンジンの結果ページは、結果を押した瞬間（`mousedown`）にリンクの `href` を自社のリダイレクタに差し替えていました。クリックの計測です。あるメディアは、外部リンクを `touchstart` でアフィリエイトの中継 URL に書き換えていました。

どちらも詐欺ではありませんが、押した時点と離した時点でリンク先のホストが違うという形は、前に書いた `href` を書き換える広告と同じです。クエリパラメータが増えただけなら計測とみなして無視し、ホストが変わったか `target="_blank"` が新しく付いたときは、押した時点の `href` に戻してそこへ進めます。

判定はホストと `target` の変化しか見ていないので、検索エンジンのクリック計測も、正規のメディアのアフィリエイトの中継も飛ばして、元の行き先へ直接進みます。そのサイトには報酬が入りません。中継 URL が元の行き先を含んでいれば通すような緩め方は、まだ入れていません。判定が粗いところです。

## この記事のコードについて

止める側の節に書いたコードは、私が一人で作っている Safari 拡張「Undirect（アンダイレクト）」から抜き出して簡単にしたものです。ソースは GPL-3.0 で公開していて、判定の全体は [GitHub](https://github.com/kengomatsuo/undirect) の `Extension/Resources/` 以下にある `content/guard.js`、`content/bridge.js`、`lib/navigation.js` で読めます。タップと遷移の記録は端末の中だけで使い、外へは送りません。拡張そのものは [App Store](https://apps.apple.com/jp/app/id6810513194) にあります。

<!-- ============================================================
OWNER NOTES. Not part of the article. Delete everything from this comment down before pasting into Zenn.
============================================================ -->

# Owner notes (English)

Status: draft, `published: false`. Nothing was posted and no account was made. Paste everything above the comment line into Zenn.

## Before you publish

1. **The GitHub link is dead today.** `https://github.com/kengomatsuo/undirect` and the profile `github.com/kengomatsuo` both return 404 to a signed-out visitor (checked 2026-11-29), and `git ls-remote origin` answers "Your account is suspended". The last section says the source is public under GPL-3.0 and links there. Do not publish until that link opens signed out. If the repo will not be back in time, cut the last section down to its first sentence plus the App Store sentence.
2. **Run the six pages in `zenn-fake-close-repro/` on your iPhone, with Block Pop-ups on.** Every code block was run only in headless WebKit (Playwright 1.64, WebKit 26.6, iPhone 15 profile), and that build has no pop-up blocker: page 0 of the kit, a `window.open` with no tap, opened there. So the article says in its first box that the repros do not prove Safari's blocker lets them through. Both reviewers named this as the first thing Hatena commenters will go for. To run it: `cd docs/plans/app-store-growth/outreach-asg282/pieces/zenn-fake-close-repro && python3 -m http.server 8930 --bind 0.0.0.0`, then open `http://<the Mac's LAN address>:8930/` in Safari on the phone and tap through 0 to 5. Page 0 should say the blocker stopped it; pages 1 to 5 should each open a tab. If they do, replace the first two bullets of the `:::message` box with one line saying the repros were confirmed on an iPhone (model, iOS version, Block Pop-ups on), and add the result to the three-type table. I did not drive your phone: it was in TikTok with "This post has been scheduled" on screen at 21:13, so another session was using it, and the house hook refuses simulators.
3. **I disclosed at the top that I make a Safari extension against this trick**, without its name or a link, and named Undirect once, in the last section, with the GitHub and App Store links. The first reviewer said a tool that first appears in the final paragraph reads on Hatena as hidden advertising. To take the top mention out, delete the fourth bullet of the `:::message` box and the first sentence of 「止める側は何を基準にするか」.
4. **The lead says where I saw the trick:** free manga, anime and video sites that live on ads, "some of them of doubtful rights, opened for research". The second reviewer said that leaving the kind of site vague makes "so you read pirate sites" the first comment. That sentence is about you, so check you are happy to say it.
5. **The last section says taps and navigations are kept on the device and sent nowhere.** I checked `Extension/Resources` for `fetch`, `XMLHttpRequest`, `sendBeacon` and `WebSocket` and found none. Remove the sentence if you would sooner not make the claim there.
6. **The App Store link is the Japan storefront** (`apps.apple.com/jp/app/id6810513194`, returns 200 and shows アンダイレクト). The name is written 「Undirect（アンダイレクト）」.
7. **Topics** are `javascript, security, safari, ios, frontend`. The research file guessed `browser` and `個人開発`; I dropped `個人開発` because the piece is a teardown and that topic invites the "promotion" reading, and swapped `browser` (320 articles) for `ios` (6,258).
8. No real site, publisher or ad network is named, and no country. The search engine and the media site with the link swap are "a major search engine" and "a media site".
9. Not decided for you: a licence line for the article's own snippets (a reviewer asked whether readers may paste code that was "cut from GPL code"). One sentence such as "the snippets in this article are CC0" would settle it.

## Two things the checks found outside the article

- `guard.js` and `bridge.js` read `form?.action` in `pressed()`. A form with a child named `action` (`<input name="action">`) hides that property, so the guard records the press as pointing at the page's own site instead of where the form goes. The article's snippet reads the attribute. Worth a card.
- The link-swap undo (B2 in `guard.js`) also strips a real media site's affiliate relay and a search engine's click tracking, since it only asks whether the host changed. The article says so plainly and calls it the rough part of the judgement. Letting a relay through when its URL carries the original destination would be the fix.

## Section by section

- **Lead.** The scene (you press the × on an ad, the ad goes, a casino tab opens), the App Store review complaint, where I saw the trick, and the hook: it is not always a mis-tap, some pages are built so that pressing the × exactly is what opens the ad. Then what the article covers.
- **Message box.** What "my WebKit" and "the simulator" mean each time they appear and what neither proves, no site names, the repro code is for local use, and the disclosure that I make an extension against this.
- **なぜポップアップブロックを通り抜けるのか (why the pop-up blocker lets it through).** The blocker only stops `window.open` with no user action behind it. A tap gives the page transient activation, which ad code cannot fake, so every trick waits for a real tap and rides it, and the × is where the reader comes to tap. Chrome has refused new tabs to sites with fake controls and transparent click layers since 2018 (Chromium Blog link); I say I could not confirm an equivalent in Safari.
- **型1 (type 1): the × has an open handler.** A `div` with `role="button"` and `aria-label="閉じる"` whose click opens the ad and then removes the banner. The banner really goes, so the reader thinks they closed it and touched something by accident. Mentions the simpler form where the × is painted into a banner that is one big link, and that the tags I read mostly use the next two.
- **型2 (type 2): the × is real, a transparent sheet sits in front.** A full-screen invisible `<form target="_blank">` with one full-size submit button: any tap submits it and opens the ad, the real × never receives the tap, and a second tap closes. Stack drawing and a Mermaid sequence diagram. It never calls `window.open` and does not block scrolling. The real tag builds exactly this (fixed, 100% by 100%, z-index 1000). Variant from a real video site: an empty `div` at `opacity:0.01`, `z-index:999999`, re-laid every 2 seconds, which opens on every tap.
- **型3 (type 3): nothing on screen, `document` picks the tap up first.** A capture-phase click listener creates an `<a target="_blank">` and clicks it, so the real × closes the banner and the ad opens too; `stopPropagation()` on the × cannot stop it. A made-up link gets round a patched `window.open`; a second snippet takes `open` from a fresh iframe's own window for the same reason. Another network's obfuscated tag still carries the name `isNotAnchorOrJSLink`. Table comparing the three types.
- **実物のタグは全部入り (the real tag has all of it).** 70 KB with a fingerprinting library; serving methods named in the source; the ten events it hooks; another network swaps a link's `href` at `mousedown`. One site armed the tag only after a real press and a server-set wait; its own developers left comments that ads kept firing on reader pages and that patching `window.open` did not stop it; later it moved the gate to its own subdomain, served a list of extensions it looks for, and turns headless browsers away. On that site the publisher built the delivery itself.
- **タブが開くだけでは終わらない (a tab is not the end of it).** Same-tab redirects (2 of 4 destinations on that site), the ad tab rewriting the tab you came from through `window.opener` (`null` for links and forms unless `rel="opener"`), and the ad page pushing two history entries so the Back button lands on another advertiser. Safari in the simulator skips entries from a page nobody touched and the trap works after a press; the headless result (trapped 4 runs of 4) is in a folded block because it is not Safari's behaviour.
- **見分ける手がかりと避け方 (telling and avoiding).** You cannot tell by looking; three behaviours point to a type. What a reader can do, which is not much: close the opened tab from the tab overview without touching anything in it and without the Back button, use Reader on article pages, Hide Distracting Items removes a type 1 banner but not the sheet or the listener, keep Block Pop-ups on, and a content blocker works when the loader host is on its list and lags when the site serves the gate itself.
- **自分のサイトの広告にこれをやらせない (for site owners).** An ad tag pasted as `<script>` runs with the page's full rights. A cross-origin iframe stops full-page sheets and document listeners; `sandbox` stops the rest. Table of four `sandbox` values tested for `window.open` and top navigation, why `allow-popups-to-escape-sandbox` is needed, that the opened tab could not move the parent through `opener.top`, and that `allow-same-origin` being absent breaks some tags. Pop-under tags do not work in an iframe at all, so the sure answer is not to carry them. Make a close button a `<button type="button">` that only closes.
- **止める側は何を基準にするか (what a blocker can go by).** Three tests that failed in my extension: "was there a real tap", "did the page's own code call it", "does the window ask for a size" (a pop asked for 800 by 600 and called `focus()` every 300 ms). What was left: compare where the pressed element pointed with where the page is trying to go, with a working snippet, and which types it does and does not catch. Eight things a real implementation adds, the admission that an ad can fake the way back, and a Mermaid flowchart of the judgement.
- **透明な板を見つける (finding the sheet).** `tapCatcherAt(x, y)`: covers 55% of the screen, paints nothing, and is either a `_blank` form or link, or an empty opacity-hidden floating layer. A plain transparent backdrop is suspected only after the page has stolen a tap once. Removing the sheet on `pointerdown` kills the click, so 350 ms later the click is sent on to what was underneath, and that forwarded click is not a trusted one.
- **無害なそっくりさん (harmless lookalikes).** A search engine swaps result links to its redirector at `mousedown`, a media site swaps outbound links to an affiliate relay at `touchstart`. Same shape as an ad's link swap, and the judgement undoes both, which costs that site its fee. I call it the rough part.
- **この記事のコードについて (about the code).** The one place Undirect is named: the snippets are cut down from it, source is GPL-3.0 on GitHub with the three file names, records stay on the device, and the App Store link.

## How it was checked

- Every code block was extracted from this file and run in headless WebKit 26.6 after the last edit: type 1 opens one tab and removes the banner; type 2 opens on the first tap and the real × works on the second; removing the form inside the submit handler cancels the submission; the veil variant opens again once 2 s have passed; type 3 and the iframe variant open a tab with zero calls to the page's `window.open`; the press snippet stops type 1, lets a plain link through and survives a form whose `action` is hidden by a child; `tapCatcherAt` returns the form and the veil and `null` for a modal; the four `sandbox` rows; `opener.top.location` throws from the opened tab; `window.opener` is `null` for a link and a form and set for `window.open`; the Back snippet never returns to the starting page.
- Chrome's 2018 measure was read from the Chromium Blog posts of 2017-11-08 and 2018-11-05 and Google's list of abusive experiences. The label 「気をそらす項目を非表示」 was checked against Japanese how-to articles; 「ポップアップブロック」 is from memory.
- The Japanese was read by a separate agent that was given only the article text, three times. Round one marked 28 points, round two 31 and round three 12. What changed most: the iframe section contradicted its own table and lacked `allow-popups-to-escape-sandbox`; the press test does not catch the form type and the text did not say so; headless WebKit was being treated as Safari; the long-press tip worked on none of the three types and was removed; `window.opener` is `null` for `_blank` links; the type 3 iframe snippet would have run at page load; plain and polite forms were mixed; phrases that read as translated ("document が先に聞いている", "窓", "単独で黒です") were rewritten.
- Not done, from the reviews: a Safari column in the three-type table (needs item 2 above), the Safari version that shipped WebKit bug 241885, a licence line for the snippets, and a new title. The third reader said 「偽の閉じるボタン」 does not fit types 2 and 3, where the × is real; I kept the phrase in the title because it is the one readers know, and the lead now defines it as any build where pressing the × opens an ad.
