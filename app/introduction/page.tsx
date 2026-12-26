"use client";

import Link from "next/link";
import IntroductionBox from "@/components/introduction/IntroductionBox";
import { motion } from "framer-motion";
import InViewMotion from "@/components/introduction/InViewMotion";
import ThemeToggle from "@/components/common/ThemeToggle";

const Page = () => {
  const processColor = " text-yellow-600 dark:text-function px-1.5 py-0.5 rounded-lg bg-function/15 my-1 inline-block";
  const variableColor = "text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded-lg bg-variable/10";
  const numberColor = "text-green-600 dark:text-green-400 px-1.5 py-0.5 rounded-lg bg-number/10";
  const stringColor = "text-string px-1.5 py-0.5 rounded-lg bg-string/10";

  return (
    <div className="py-6 px-4 max-w-xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <Link href="/" className="flex gap-1.5 items-center text-sm font-bold hover:text-main transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          <span>ホームへ戻る</span>
        </Link>
        <ThemeToggle />
      </div>

      <h1 className="my-6 text-center text-3xl font-bold">DNCL2の説明</h1>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <p className="m-4 p-4 border border-gray-300 dark:border-gray-600 rounded-xl bg-2 shadow-sm">
          以下で共通テスト用プログラム表記(通称DNCL2)の文法の解説をしますが、本サイトはこの文法を知らなくてもブロック操作で学習できるよう設計されています。
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <IntroductionBox title="0. DNCL2とは">
          <p className="leading-relaxed">
            DNCL2とは、大学入学共通テスト『情報Ⅰ』で採用されている共通テスト用プログラム表記です。
            <br />
            従来のセンター試験・共通テスト『情報関係基礎』で使用されていたDNCLとは異なる部分があります。
            <br />
            以下では本アプリを使用していただくにあたり重要となるDNCL2の基本文法を簡潔に説明します。
          </p>
        </IntroductionBox>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
      >
        <IntroductionBox title="1. 変数と値">
          <p className="leading-relaxed">
            変数名は英字や日本語などで表します。配列は、<span className={variableColor}>Data</span>[2,4] のように表し、配列の要素は『<span className={variableColor}>Tokuten</span>[2]』のように要素の番号を当てて表します。
            <br />
            文字列は、&quot;&quot;でくくって表現します。
            <br />
            （例）<span className={stringColor}>&quot;こんにちは&quot;</span>
          </p>
        </IntroductionBox>
      </motion.div>

      <InViewMotion>
        <IntroductionBox title="2. 表示文">
          <p className="leading-relaxed">
            表示文では数値や文字列や変数の値を表示します。
            <br />
            （例）<span className={"font-bold" + processColor}>表示する(<span className={stringColor}>&quot;こんにちは&quot;</span>)</span>
            <br />
            このように、<span className={"font-bold" + processColor}>表示する(<span className={variableColor}>変数</span>)</span>と、表示したい値・変数・文字列を書くことで画面に出力できます。
          </p>
        </IntroductionBox>
      </InViewMotion>

      <InViewMotion>
        <IntroductionBox title="3. 代入文">
          <p className="leading-relaxed mb-3">
            代入文は変数に値を設定します。左辺に変数や配列、右辺に代入する値を書きます。
          </p>
          <div className="flex flex-wrap justify-evenly gap-2 text-sm">
            <div>（例）<span className={variableColor}>Tokuten</span>[4] = <span className={numberColor}>100</span></div>
            <div><span className={variableColor}>kazu</span> = <span className={numberColor}>2</span></div>
            <div><span className={variableColor}>Data</span> = [10, 20, 30, 20]</div>
          </div>
        </IntroductionBox>
      </InViewMotion>

      <InViewMotion>
        <IntroductionBox title="4. 演算">
          <div className="leading-relaxed space-y-3">
            <p>
              加減乗除の四則演算は、『+』、『-』、『×』、『/』で指定します。整数同士の演算では商は『÷』、余りは『%』です。また、()の使用も可能です。
            </p>
            <p>
              数値や文字列は『==』(等しい)、『!=』(等しくない)で比較できます。『and』(かつ)や『or』(または)や『not』(でない)を用いることや、『&lt;』(より小さい)や『&gt;=』(以上)で論理式の真偽を記述することができます。
            </p>
            <div className="flex flex-col gap-2 p-3 rounded-xl bg-3/60 text-sm">
              <div><span className={stringColor}>&quot;red&quot;</span> != <span className={stringColor}>&quot;blue&quot;</span></div>
              <div><span className={variableColor}>kosu</span> &lt; <span className={numberColor}>12</span> and <span className={variableColor}>kosu</span> % <span className={numberColor}>2</span> == <span className={numberColor}>0</span></div>
              <div><span className={variableColor}>nyuryoku</span> = 【外部からの入力】</div>
            </div>
            <p>
              <span className="border-b border-gray-500 pb-0.5 font-bold">= (代入) と == (等しい) の混同に注意してください。</span>
            </p>
          </div>
        </IntroductionBox>
      </InViewMotion>

      <InViewMotion>
        <div className="py-6 mx-4">
          <h2 className="ml-4 mb-2 font-bold text-2xl">5. 制御文</h2>
          <h3 className="ml-4 mb-2 text-xl font-bold">5.1. 条件分岐文</h3>
          <div className="p-4 bg-2 rounded-xl space-y-1">
            <p className="mb-3">条件分岐文は、条件が満たされているならば処理を行います。条件を満たさない場合の処理を書くことも可能です。</p>
            <p>もし <span className="text-reserved font-bold">[条件]</span> ならば:</p>
            <div className={"border-l-2 border-gray-400 ml-2 pl-2" + processColor}>[処理1]</div>
            <p>そうでなくもし <span className="text-reserved font-bold">[条件2]</span> ならば:</p>
            <div className={"border-l-2 border-gray-400 ml-2 pl-2" + processColor}>[処理2]</div>
            <p>そうでなければ:</p>
            <div className="flex items-center">
              <span className="ml-2 w-2 h-4 border-l-2 border-b-2 border-gray-400"></span>
              <div className={"ml-2 pl-2" + processColor}>[処理3]</div>
            </div>
          </div>
        </div>
      </InViewMotion>

      <InViewMotion>
        <div className="py-4 mx-4">
          <h3 className="ml-4 mb-2 text-xl font-bold">5.2. 条件繰り返し文</h3>
          <div className="p-4 bg-2 rounded-xl space-y-1">
            <p className="mb-3">条件繰り返し文は、条件が満たされている間、処理を繰り返し行います。処理から抜け出せない無限ループを組まないように注意しましょう。</p>
            <p><span className="text-reserved font-bold">[条件]</span> の間繰り返す:</p>
            <div className="flex items-center">
              <span className="ml-2 w-2 h-4 border-l-2 border-b-2 border-gray-400"></span>
              <div className={"ml-2 pl-2" + processColor}>[処理]</div>
            </div>
          </div>
        </div>
      </InViewMotion>

      <InViewMotion>
        <div className="py-4 mx-4">
          <h3 className="ml-4 mb-2 text-xl font-bold">5.3. 順次繰り返し文</h3>
          <div className="p-4 bg-2 rounded-xl space-y-1">
            <p className="mb-3">順次繰り返し文は、変数の値を増やしながら（または減らしながら）処理を繰り返し行います。</p>
            <p><span className={variableColor}>[変数]</span> を <span className={numberColor}>[初期値]</span> から <span className={numberColor}>[終了値]</span> まで <span className="text-yellow-600 dark:text-yellow-400 font-bold">[差分]</span> ずつ増やしながら繰り返す:</p>
            <div className="flex items-center">
              <span className="ml-2 w-2 h-4 border-l-2 border-b-2 border-gray-400"></span>
              <div className={"ml-2 pl-2" + processColor}>[処理]</div>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 pt-1">（減らしながらの場合もあります）</p>
          </div>
        </div>
      </InViewMotion>

      <InViewMotion>
        <div className="py-6 mx-4">
          <h2 className="ml-4 mb-2 font-bold text-2xl">6. 用意された関数の呼び出し</h2>
          <h3 className="ml-4 mb-2 text-xl font-bold">6.1. 値を返す関数</h3>
          <div className="p-4 bg-2 rounded-xl leading-relaxed space-y-2">
            <p>
              関数とは、値を渡すと新たな値を生成したり、決まった処理を行ったりするものです。本アプリでは「切り捨て」「文字」「数値」「平方根」「絶対値」「四捨五入」「長さ」などの関数が使えます。
            </p>
            <p>
              例：<span className={variableColor}>y</span> = <span className={"font-bold" + processColor}>切り捨て</span>(<span className={variableColor}>x</span>) …… <span className={variableColor}>x</span> の小数点以下を切り捨てた値が <span className={variableColor}>y</span> に代入されます。
            </p>
          </div>
        </div>
      </InViewMotion>

      <InViewMotion>
        <div className="py-4 mx-4">
          <h3 className="ml-4 mb-2 text-xl font-bold">6.2. 値を返さない関数</h3>
          <div className="p-4 bg-2 rounded-xl leading-relaxed space-y-2">
            <p>
              値を返す代わりに、画面出力などの処理を行う関数もあります。代表的なものが <span className={"font-bold" + processColor}>表示する</span> です。
            </p>
            <div className="p-2 rounded-lg bg-3/60 text-sm">
              <span className={"font-bold" + processColor}>表示する</span>(<span className={stringColor}>&quot;結果は&quot;</span> + <span className={"font-bold" + processColor}>文字</span>(<span className={variableColor}>x</span>))
            </div>
          </div>
        </div>
      </InViewMotion>

      <InViewMotion>
        <IntroductionBox title="7. 新しい関数の定義(旧DNCLの場合)">
          <div className="leading-relaxed space-y-2">
            <p>関数を自作する場合、構文の形は以下のようになります。</p>
            <div className="p-3 rounded-xl bg-3/60 text-sm space-y-1">
              <p>関数 <span className={"font-bold" + processColor}>関数名</span>(<span className={variableColor}>引数列</span>)を</p>
              <div className={"border-l-2 border-gray-400 ml-2 pl-2" + processColor}>[処理]</div>
              <p>と定義する</p>
            </div>
            <p>例えば『二乗』という関数を自作すると次のようになります。</p>
            <div className="p-3 rounded-xl bg-3/60 text-sm space-y-1">
              <p>関数 <span className={"font-bold" + processColor}>二乗</span>(<span className={variableColor}>x</span>)を</p>
              <div className="border-l-2 border-gray-400 ml-2 pl-2 space-y-1">
                <div><span className={variableColor}>y</span> = <span className={variableColor}>x</span> × <span className={variableColor}>x</span></div>
                <div><span className={variableColor}>y</span> <span className="text-reserved font-bold">を返す</span></div>
              </div>
              <p>と定義する</p>
            </div>
          </div>
        </IntroductionBox>
      </InViewMotion>

      <InViewMotion>
        <IntroductionBox title="8. コメントアウト">
          <div className="leading-relaxed space-y-2">
            <p>
              プログラム上に実行されないメモを書きたい場合は、# の後に文言を書くことでその部分が実行されずにコメントアウトされます。
            </p>
            <p>
              ただし、コメントアウトばかりでは見にくいため、わかりやすい変数名をつけて読みやすいプログラムを書くことが望まれます。
            </p>
            <div className="p-3 rounded-xl bg-3/60 text-sm">
              <span className={variableColor}>atai</span> = <span className={processColor}>乱数()</span>{" "}
              <span className="bg-green-300/30 px-2 py-0.5 rounded-lg"># 0以上1未満の数をataiに代入</span>
            </div>
          </div>
        </IntroductionBox>
      </InViewMotion>

      <div className="mx-4 my-8 flex flex-col sm:flex-row gap-3">
        <Link
          href="/questions"
          className="flex-1 py-3 px-4 rounded-2xl bg-main hover:bg-main-hover text-white font-bold text-center shadow-md transition-colors"
        >
          練習問題に挑戦する
        </Link>
        <Link
          href="/editor?new=1"
          className="flex-1 py-3 px-4 rounded-2xl bg-2 hover:bg-2-hover font-bold text-center shadow-md transition-colors"
        >
          エディタで書いてみる
        </Link>
      </div>

      <Link href="/" className="flex gap-2 justify-center items-center my-6 hover:text-main transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
        <p className="text-lg">ホームに戻る</p>
      </Link>
    </div>
  );
};

export default Page;
