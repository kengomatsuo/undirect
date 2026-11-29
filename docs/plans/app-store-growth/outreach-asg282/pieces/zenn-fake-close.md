---
title: "広告の×を押したのに別タブが開く。偽の閉じるボタンの実装を読んで再現する"
emoji: "❎"
type: "tech"
topics: ["javascript", "security", "safari", "browser", "frontend"]
published: false
---

漫画を読んでいたら画面の下に広告が出て、隅の小さな×を押した。広告は消えたのに、新しいタブでカジノのページが開いている。広告ブロッカーのApp Storeレビューを読むと、「閉じようとして押すと別のタブが開く」という不満が何年も前から並んでいます。

自分の指が太いせいだと思っていた人へ。あれは押し間違いではありません。×を正確に押せたから開いたのです。

この記事では、実際に配信されていた広告タグを読んだ結果をもとに、「偽の閉じるボタン」の作りを3つの型に分けて、最小のコードで再現します。そのあとで、利用者として見分ける方法と避ける方法、自分のサイトに貼った広告にこれをやらせない方法、止める側が何を基準にすればいいかを書きます。

:::message
**検証環境について**
再現コードは WebKit 26.6（Playwright のヘッドレス、iPhone 15 のデバイスプロファイル）で動作を確かめました。実際のサイトの観察は、同じヘッドレス WebKit と iOS シミュレータの Safari によるものです。実機の iPhone で計測した結果ではありません。
サイト名と広告ネットワーク名は書かず、手口の形だけを扱います。再現コードの飛び先は `example` ドメインにしてあります。手元で動きを確かめるためのコードで、公開サイトに置くためのものではありません。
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

ブラウザはタップやクリックの直後だけ、ページに「いまユーザーが操作した」という印を与えます。HTML の仕様で transient activation と呼ばれているものです。この印がある間に呼ばれた `window.open` は、ブロックされずに通ります。

広告のコードは、この印を自分で作ることができません。だから仕掛けはどれも、本物のタップを待って、それに乗る形になります。待つ場所として×は都合がよく、広告を出しさえすれば、利用者のほうから押しに来てくれます。

## 型1：×はただの絵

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

バナーが本当に消えるところが、この型のよくできた点です。元のタブに戻ると広告はなくなっているので、利用者は「閉じるのには成功したが、ついでに何か触ってしまった」と受け取ります。

偽の×と聞いて多くの人が思い浮かべるのはこの型でしょう。ただ、私が読んだタグの主力は次の2つでした。

## 型2：×は本物だが、手前に透明な板がある

×を押すと必ず一度は別タブが開き、戻ってもう一度押すと今度は閉じる。この挙動なら型2です。×そのものには細工がなく、タップが×に届いていません。

```text
z-index 2147483647   透明な <form target="_blank">   ← タップはここで止まる
z-index 1000         広告バナーと ×                  ← 届かない
z-index auto         記事の本文
```

```html:type2.html
<form action="https://ad.example/" target="_blank"
      style="position:fixed; inset:0; z-index:2147483647; margin:0; opacity:0">
  <input type="submit" value="" style="width:100%; height:100%; opacity:0">
</form>

<script>
  const form = document.querySelector("form");
  form.addEventListener("submit", () => setTimeout(() => form.remove(), 50));
</script>
```

画面いっぱいに広げた透明なフォームで、中身は同じ大きさの送信ボタンが1つだけです。画面のどこを押しても送信ボタンを押したことになり、`target="_blank"` なので新しいタブで `action` の URL が開きます。`window.open` は一度も呼んでいません。

```mermaid
sequenceDiagram
    participant U as 指
    participant F as 透明なフォーム
    participant X as 本物の×
    participant S as Safari
    U->>F: ×の位置をタップ
    Note over X: タップは届かない
    F->>S: 送信（target="_blank"）
    S-->>U: 新しいタブで広告を表示
    F->>F: 50ms後に自分を消す
    U->>X: 戻ってもう一度タップ
    X-->>U: 今度は閉じる
```

手元の WebKit では、一度目のタップで新しいタブが1つ開き、下に置いた本物の×のハンドラは呼ばれませんでした。二度目のタップで初めて×が動きます。

この型で覚えておきたい点が2つあります。

1つ目は、JavaScript が要らないことです。上のスクリプトは後片付けをしているだけで、開く動作はフォームと送信ボタンという HTML だけで成り立っています。JavaScript を切っても開きます。

2つ目は、スクロールが止まらないことです。透明な板は指のスワイプを邪魔しないので、読んでいる間は板があることに気づけません。押した瞬間にだけ正体が出ます。

私が読んだ広告タグには、この形を作る関数がそのまま入っていました。`position: fixed`、幅と高さが 100%、`z-index: 1000` の透明な `form` に送信用の `input` が1つ、という構成です。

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
setInterval(lay, 2000); // 消されても2秒後には敷き直す
```

`opacity: 0.01`、`z-index: 999999`、2秒ごとの敷き直しは、どれも実物にあった数字です。`opacity: 0` にしない理由はコードからは読み取れませんでした。完全に透明な要素を探す検出を避けるためかもしれません。

## 型3：×も本物で板もない。document が先に聞いている

3つ目は、画面の上に何も足しません。`document` にキャプチャフェーズのリスナーを1つ付けるだけです。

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

キャプチャフェーズのリスナーは、イベントが×に届く前に `document` の側で走ります。×のハンドラもそのあとで普通に動くので、バナーは閉じ、広告のタブも開きます。手元の WebKit でも、1回のタップで両方が起きました。

`window.open` を呼ばずに、その場で作ったリンクを `click()` しているのには理由があります。ポップアップ対策としてよくあるのが `window.open` を差し替える方法で、リンクのクリックならそれに引っかかりません。私が読んだタグにも、`target="_blank"` の `a` を作って自分のハンドラからクリックする関数がありました。このタグを載せていたサイトのスクリプトには、`window.open` を差し替えても広告は止まらなかった、という開発者自身のコメントが残っています。

`window.open` を使う場合にも抜け道があります。

```js:type3-iframe.js
const frame = document.createElement("iframe");
frame.style.display = "none";
document.body.append(frame);
frame.contentWindow.open("https://ad.example/", "_blank");
```

作ったばかりの `iframe` は自分専用の `window` を持っていて、その `open` は誰にも差し替えられていません。親ページの `window.open` を差し替えて呼び出しを数えておき、このコードを動かすと、数は 0 のままタブが開きました。これも実物のタグで使われていた手です。

別のネットワークのタグは難読化されていましたが、文字列テーブルに `isNotAnchorOrJSLink` という名前が残っていました。名前から読むかぎり、押されたものがリンクではないときに発動する、という条件です。リンクではなく、利用者が自分から押しに来るもの。×はその代表です。

ここまでの3つを並べます。

| | ×の正体 | 仕掛けのある場所 | 一度目のタップで起きること |
| --- | --- | --- | --- |
| 型1 ただの絵 | 開く処理が付いた要素 | ×そのもの | 広告が開き、バナーも消える |
| 型2 透明な板 | 本物。ただしタップが届かない | ×の手前の透明な層 | 広告だけが開く。二度目で×が動く |
| 型3 先回り | 本物 | `document` のリスナー | 広告が開き、バナーも消える |

## 実物のタグは全部入り

実際に配信されていたタグは、型のどれか1つを選んでいるわけではありません。私が読んだものは 70KB あり、中にブラウザのフィンガープリントを取るライブラリが丸ごと入っていました。出し方の名前がソースに残っていて、`POP_UP`、`POP_UNDER`、`NEW_TAB_FOCUS`、`NEW_TAB_REPLACE`、`POP_IN_PAGE` のほか、広告ブロッカーを検知したときの代替手段がいくつかと、戻るボタンでのリダイレクトがありました。

フックしているイベントは `click`、`mouseup`、`mousemove`、`mouseout`、`touchstart`、`touchend`、`popstate`、`beforeunload`、`focus`、`message` です。型2の板も型3の先回りも、1つのタグが状況に応じて使い分けます。

読み込まれ方にも工夫があります。あるサイトでは、ページのインラインスクリプトが本物の `pointerdown` か `keydown` を待ち、サーバーが決めた待ち時間を置いてから「出してよいか」をサーバーに問い合わせ、許可が返ったときにだけタグを `head` に足していました。ページを開いてすぐには何も起きず、しばらく読んだあとのタップで急に開くのはこのためです。

このサイトは後日、問い合わせ先を自分のサブドメインに移しました。ページが読み込む 26 個のスクリプトのどれにも広告のコードはなく、配信元は実行時に決まります。入れている拡張機能を調べるためのリストまで配っていました。

ここから分かるのは、広告ネットワークが勝手にやっているとは限らない、ということです。お金を受け取っているのはサイト自身で、仕掛けを配っているのもサイト自身でした。

## 開いたあとにも続きがある

新しいタブが開いて終わり、とは限りません。

まず、同じタブのまま飛ばす出し方があります。タップに乗って `location.href` を書き換えるだけです。あるサイトでは、入口のボタンを押して起きた4回の遷移のうち2回が、新しいタブではなく同じタブでの移動でした。閉じる対象のタブがなく、読んでいたページのほうがなくなります。

次に、元のタブの書き換えです。開いた広告ページの側に `window.opener.location.href = url` というコードがありました。広告のタブを閉じて戻ると、読んでいたはずのページが別のサイトになっています。ヘッドレス WebKit では毎回ではなく、3回に1回ほど、タップの20秒ほどあとに起きました。

最後が戻るボタンです。広告ページは、広告主へ転送する直前に履歴を2つ積んでいました。読んだコードを要約するとこうなります。

```js
// 広告ページが、広告主へ転送する直前にやること
const trap = "https://" + location.host + "/別の広告枠のパス";
history.pushState(null, document.title, trap);
history.pushState(null, document.title, trap);
location.href = "https://advertiser.example/";
```

戻るボタンを押すと、積まれた URL が読み込まれ、そこからまた別の広告主へ転送されます。そのページも自分の履歴を積むので、押すたびに罠が補充されます。ヘッドレス WebKit で4回試して4回とも、戻るボタンを3回押しても元のページには戻れず、着いたのは VPN の申込みページ、ベッティングサイト、通販サイトなどです。上の要約コードを手元のページに置いて試しても、同じように戻れなくなりました。

WebKit には、操作なしで積まれた履歴を戻るボタンで飛ばす対策が入っています（[bug 241885](https://bugs.webkit.org/show_bug.cgi?id=241885)）。ヘッドレス WebKit ではこの対策が働かず、誰も触っていないページが積んだ履歴でも罠になりました。iOS シミュレータの Safari では、一度も触っていないページが積んだ履歴は飛ばされ、ページを一度押したあとでは罠が働きました。広告のタブの中を触ると、その操作が罠を有効にするおそれがあります。

## 見分け方と避け方

見た目で見分ける方法はありません。3つの型はどれも、画面に出ているものが本物の閉じるボタンと同じだからです。手がかりになるのは挙動です。

- ×を押すと一度目は別タブが開き、戻って同じ場所を押すと今度は閉じる。型2です。
- ×でなくても、ページのどこを押しても開く。型2か型3で、押した場所は関係がありません。×を狙う精度を上げても結果は同じです。
- ×を長押しするとリンクのプレビューが出る。閉じるボタンに URL はないので、プレビューが出たらその×はリンクです。ただし、これで分かるのは `a` 要素で作られた×だけで、型1のように JavaScript で開くものには何も出ません。

避け方は、×との勝負に乗らないことに尽きます。

1. **×を押さずに済ませる。** 記事のページならリーダー表示に切り替えると、ページに重ねられたバナーごと出てこなくなります。目に見えるバナーは、Safari の「気をそらす項目を非表示」（iOS 18 以降）でも消せます。
2. **開いてしまったタブは、中を触らずにタブごと閉じる。** 戻るボタンも押しません。前の節で見たとおり、広告のタブの中での操作は、次の仕掛けを有効にするおそれがあります。「閉じる」や「OK」が表示されていても、押す相手はタブの一覧の×です。
3. **ポップアップブロックはオンのままにする。** この記事の手口には効きませんが、タップなしで開く古典的なポップアップは今も止めています。
4. **コンテンツブロッカーは効く場合と効かない場合がある。** 配信元のホストがリストに載っていれば、読み込みごと止まります。ローダーが HTML に `script` タグで直書きされていたサイトでは、そのホスト1つを止めるだけで全部止まりました。サイト自身のサブドメインから配り、配信元を実行時に決める作りだと、リストは後追いになります。

## 自分のサイトの広告にこれをやらせない

サイトを運営する側の話です。広告タグを `<script>` でページに直接貼ると、そのコードはページと同じ権限で動きます。画面全体に板を敷くことも、`document` にリスナーを付けることも、`location` を書き換えることもできます。ここまでの3つの型は、すべてこの前提に立っています。

別オリジンの `iframe` に入れるだけで、できることは枠の中に限られます。さらに `sandbox` を付けると、窓を開くことと親ページを飛ばすことも止められます。

```html
<iframe src="https://ads.example/slot.html"
        sandbox="allow-scripts"></iframe>
```

枠の中のボタンから `window.open` と `top.location.href` の書き換えを試すコードを置いて、手元の WebKit で比べました。

| `sandbox` 属性 | `window.open` | `top.location.href` の書き換え |
| --- | --- | --- |
| なし | タブが開く | 親ページが飛ぶ |
| `allow-scripts` | `null` が返り、開かない | `SecurityError` |
| `allow-scripts allow-popups` | タブが開く | `SecurityError` |

広告は押されたら広告主のページを開くものなので、現実には `allow-popups` を外せないことが多いはずです。それでも、枠の外に板を敷けない、親ページを飛ばせない、という2点は守れます。枠の中の×が偽物である可能性は残りますが、被害は枠の中のタップに限られます。

自分で閉じるボタンを作るときは `<button type="button">` を使い、閉じる以外のことをさせないでください。当たり前に聞こえますが、型1との違いはそこだけです。

## 止める側は何を基準にするか

ここからは、この手口を止めるコードを書いたときの話です。最初に使った基準は3つとも破られました。

1つ目は、本物のタップがあったかどうかです。最初の版は、利用者がリンクやボタンを押した直後なら `window.open` を許していました。相手は本物のタップを待って乗るのですから、欲しがっているものをそのまま渡す設計でした。

2つ目は、ページ自身のコードが呼んだかどうかです。スタックトレースのいちばん近い呼び出し元がそのサイトのスクリプトなら許す、としました。広告ネットワークという「よそ者」だけを締め出すつもりでした。前に書いたとおり、仕掛けをサイト自身のサブドメインから配るサイトが現れて、この基準も意味を失いました。

3つ目は、窓にサイズの指定があるかどうかです。サインインや共有の小窓は `window.open(url, "_blank", "width=500,height=620")` のように大きさを指定します。裏で開きたいポップアンダーに小窓は役に立たないので、サイズ指定があれば本物、と考えました。ところが `width=800,height=600` を指定し、前面に出るまで 300ms ごとに `focus()` を呼び続ける広告が出てきました。

残った基準は1つです。**押したものが指していた先と、実際に開こうとしている先が食い違っているか。**

```js:press-vs-destination.js
const TAP_MS = 1500; // タップが原因とみなす時間
let press = { at: -Infinity, host: "" };

// 押した瞬間に、その要素が本来どこへ行くものかを控える
addEventListener("pointerdown", (e) => {
  if (!e.isTrusted) return;
  const link = e.target.closest("a[href], area[href]");
  const form = e.target.closest("form[action]");
  const url = link?.href || form?.action || "";
  press = { at: performance.now(), host: url ? new URL(url).hostname : "" };
}, true);

const nativeOpen = window.open;
window.open = function (url, ...rest) {
  const host = new URL(url, location.href).hostname;
  const crossSite = host !== location.hostname;
  const justPressed = performance.now() - press.at <= TAP_MS;
  if (crossSite && justPressed && host !== press.host) {
    console.warn("押した先と違うサイトが開こうとしました:", host);
    return null;
  }
  return nativeOpen.call(this, url, ...rest);
};
```

×には行き先がありません。`a` でも `form` でもないので、控えられる行き先は空です。その直後に別サイトの窓が開こうとしたら、タップが横取りされたと判断できます。型1の再現ページにこのコードを先に読み込ませると、バナーは消え、タブは開きませんでした。行き先が一致する普通の外部リンクは、そのまま開きます。

実用にするには足すものがあります。

- サイトの比較はホスト名の完全一致ではなく登録ドメイン（eTLD+1）で行う。`www.site.com` のページが `cdn.site.com` のスクリプトを使うのは普通です。
- 型3で見たとおり、`window.open` だけでは足りない。`iframe` の `contentWindow`、`HTMLElement.prototype.click`、`HTMLFormElement.prototype.submit`、`dispatchEvent` にも同じ判定を入れます。
- `window.location` は仕様上、差し替えができない。同じタブでの遷移はページの中からは見張れないので、拡張機能のバックグラウンド側で `webNavigation.onBeforeNavigate` とタップの時刻を突き合わせます。
- サインインは通す。行き先の URL が元のページへの戻り先（`redirect_uri` など）を持っていれば、帰ってくるつもりのある遷移です。広告には戻り先を書く理由がありません。新しい窓の場合は、サイズ指定と戻り先の両方がそろったときだけ通します。

```mermaid
flowchart TD
    A["タップ：押した要素の行き先を控える"] --> B{"1.5秒以内に別サイトへの窓か遷移"}
    B -- ない --> P1["何もしない"]
    B -- ある --> C{"押した要素の行き先と同じサイト"}
    C -- 同じ --> P2["通す（普通のリンク）"]
    C -- 違う --> D{"URLが元のページへの戻り先を持つ"}
    D -- 持つ --> P3["通す（サインインや決済）"]
    D -- 持たない --> S["止める（タップの横取り）"]
```

### 透明な板を見つける

型2は、押された座標にある要素を調べれば見つかります。

```js:tap-catcher.js
const COVERAGE = 0.55; // 画面の55%以上を覆っていれば「面」とみなす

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
  if (s.backgroundColor === "transparent") return true;
  const alpha = /^rgba\(.*,\s*([\d.]+)\)$/.exec(s.backgroundColor);
  return alpha !== null && parseFloat(alpha[1]) < 0.05;
}

function floatsAbove(el) {
  const s = getComputedStyle(el);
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

画面の大半を覆い、何も描かず、しかも `target="_blank"` のフォームかリンクである。これは単独で黒です。中身が空で、自分の `opacity` で姿を消して浮いている層も、押される以外の用途がありません。上の関数は、型2のフォームと `opacity: 0.01` の `div` の両方を返し、普通のモーダルでは `null` を返しました。

判断に迷うのは、背景が `transparent` なだけの空の層です。モーダルの外側を押したら閉じる、という正当な実装が同じ形をしています。本物の背景は背景色が透明なだけで `opacity` は 1 のままですし、守っているモーダルが手前に描かれています。この形は、そのページが一度でも横取りをやったあとでだけ疑うことにしました。

もう1つ、やってみて分かったことがあります。`pointerdown` で板を取り除くと、そのタップの `click` も一緒に消えます。利用者から見ると「押したのに何も起きない」になり、止めた意味が半分なくなります。350ms 待ってブラウザから `click` が来なければ、同じ座標の下にある要素へ `click()` を送り直すことにしました。板だけが消えて、×は一度目のタップで閉じます。

### 無害なそっくりさん

押した先と開いた先を比べていると、悪意のない書き換えも引っかかります。ある大手検索エンジンの結果ページは、結果を押した瞬間（`mousedown`）にリンクの `href` を自社のリダイレクタに差し替えていました。クリックの計測です。あるメディアは、外部リンクを `touchstart` でアフィリエイトの中継 URL に書き換えていました。

どちらも詐欺ではありませんが、押した時点と離した時点でリンク先のホストが違うという形は、リンクすり替え型の広告と同じです。クエリパラメータが増えただけなら計測とみなして無視し、ホストが変わったか `target="_blank"` が新しく付いたときだけ、押した時点の `href` に戻してそこへ進めます。計測やアフィリエイトの中継は1回抜けますが、利用者は押したとおりの場所に着きます。ここは割り切りました。

## この記事のコードについて

止める側の節に書いたコードは、私が一人で作っている Safari 拡張「Undirect」から抜き出して簡単にしたものです。ソースは GPL-3.0 で公開しているので、判定の全体は [GitHub](https://github.com/kengomatsuo/undirect) の `Extension/Resources/content/guard.js` と `Extension/Resources/lib/navigation.js` で読めます。拡張そのものは [App Store](https://apps.apple.com/app/id6810513194) にあります。

<!-- ============================================================
OWNER NOTES. Not part of the article. Delete everything from this comment down before pasting into Zenn.
============================================================ -->
