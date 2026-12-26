import { DNCL2Program } from "@/types/program";

export type QuestionTestCase = {
  label: string;
  variableOverrides?: Record<string, { type: "number" | "string" | "boolean"; value: string }>;
  expectedOutput: string[];
};

export type QuestionItem = {
  id: string;
  theme: "プログラムの構文" | "複雑なプログラム";
  title: string;
  difficulty: "初級" | "中級" | "上級";
  summary: string;
  description: string;
  hint: string;
  expectedExample: string[];
  starterProgram: DNCL2Program;
  solutionProgram: DNCL2Program;
  testCases: QuestionTestCase[];
};

export const QUESTIONS: QuestionItem[] = [
  {
    id: "branch-basics",
    theme: "プログラムの構文",
    title: "条件分岐の理解",
    difficulty: "初級",
    summary: "点数に応じて「合格」「不合格」を判定します",
    description:
      "変数「点数」が80以上なら「合格」、そうでなければ「不合格」と表示するプログラムを完成させましょう。現在のコードは比較の向きが間違っています（変数名「点数」はそのままにしてください）。",
    hint: "「もし 点数 < 80 なら」の演算子「<」をクリックして「>=」に変更してみましょう。",
    expectedExample: ["不合格（点数が75のとき）", "合格（点数が80のとき）"],
    starterProgram: [
      { lineId: "q1_l1", type: "assign-variable", target: { id: "q1_score", name: "点数" }, value: { type: "number", value: "75" } },
      {
        type: "branch",
        if: {
          ifId: "q1_l2",
          condition: {
            operation: "smaller",
            values: [
              { operation: "variable", id: "q1_score" },
              { type: "number", value: "80" },
            ],
          },
          lines: [
            { lineId: "q1_l3", type: "function", id: "show", arg: { type: "string", value: "合格" } },
          ],
        },
        else: {
          elseId: "q1_l4",
          lines: [
            { lineId: "q1_l5", type: "function", id: "show", arg: { type: "string", value: "不合格" } },
          ],
        },
      },
    ],
    solutionProgram: [
      { lineId: "q1_s1", type: "assign-variable", target: { id: "q1_score", name: "点数" }, value: { type: "number", value: "75" } },
      {
        type: "branch",
        if: {
          ifId: "q1_s2",
          condition: {
            operation: "bigger-equal",
            values: [
              { operation: "variable", id: "q1_score" },
              { type: "number", value: "80" },
            ],
          },
          lines: [
            { lineId: "q1_s3", type: "function", id: "show", arg: { type: "string", value: "合格" } },
          ],
        },
        else: {
          elseId: "q1_s4",
          lines: [
            { lineId: "q1_s5", type: "function", id: "show", arg: { type: "string", value: "不合格" } },
          ],
        },
      },
    ],
    testCases: [
      { label: "点数 = 75", variableOverrides: { 点数: { type: "number", value: "75" } }, expectedOutput: ["不合格"] },
      { label: "点数 = 80", variableOverrides: { 点数: { type: "number", value: "80" } }, expectedOutput: ["合格"] },
      { label: "点数 = 95", variableOverrides: { 点数: { type: "number", value: "95" } }, expectedOutput: ["合格"] },
    ],
  },
  {
    id: "loop-basics",
    theme: "プログラムの構文",
    title: "ループと反復",
    difficulty: "初級",
    summary: "順次繰り返しを使って1から5まで順に表示します",
    description:
      "順次繰り返し文を使って、1から5までの整数を1つずつ順番に表示するプログラムを完成させましょう。",
    hint: "順次繰り返しの終了値が「3」になっています。「5」に変更して実行してみましょう。",
    expectedExample: ["1", "2", "3", "4", "5"],
    starterProgram: [
      {
        lineId: "q2_l1",
        type: "for",
        variable: { id: "q2_i", name: "i" },
        start: { type: "number", value: "1" },
        end: { type: "number", value: "3" },
        step: { type: "number", value: "1" },
        direction: "up",
        lines: [
          { lineId: "q2_l2", type: "function", id: "show", arg: { operation: "variable", id: "q2_i" } },
        ],
      },
    ],
    solutionProgram: [
      {
        lineId: "q2_s1",
        type: "for",
        variable: { id: "q2_i", name: "i" },
        start: { type: "number", value: "1" },
        end: { type: "number", value: "5" },
        step: { type: "number", value: "1" },
        direction: "up",
        lines: [
          { lineId: "q2_s2", type: "function", id: "show", arg: { operation: "variable", id: "q2_i" } },
        ],
      },
    ],
    testCases: [
      { label: "1から5を表示", expectedOutput: ["1", "2", "3", "4", "5"] },
    ],
  },
  {
    id: "function-basics",
    theme: "プログラムの構文",
    title: "関数の基礎",
    difficulty: "初級",
    summary: "切り捨て関数と文字関数を組み合わせて割り勘を計算します",
    description:
      "変数「合計」を「人数」で割った1人あたりの金額を、小数点以下を切り捨てた整数で求め、「1人あたり116円」のように表示しましょう（変数名「合計」「人数」はそのままにしてください）。",
    hint: "3行目の「合計 / 人数」の演算子を「÷」（整数商）に変えるか、4行目の変数「金額」の横の編集ボタン（鉛筆アイコン）から「切り捨て(...)」関数で包んでみましょう。",
    expectedExample: ["1人あたり116円（合計350, 人数3のとき）"],
    starterProgram: [
      { lineId: "q3_l1", type: "assign-variable", target: { id: "q3_total", name: "合計" }, value: { type: "number", value: "350" } },
      { lineId: "q3_l2", type: "assign-variable", target: { id: "q3_people", name: "人数" }, value: { type: "number", value: "3" } },
      {
        lineId: "q3_l3",
        type: "assign-variable",
        target: { id: "q3_each", name: "金額" },
        value: {
          operation: "divide",
          values: [
            { operation: "variable", id: "q3_total" },
            { operation: "variable", id: "q3_people" },
          ],
        },
      },
      {
        lineId: "q3_l4",
        type: "function",
        id: "show",
        arg: {
          operation: "add",
          values: [
            {
              operation: "add",
              values: [
                { type: "string", value: "1人あたり" },
                { operation: "function", id: "str", arg: { operation: "variable", id: "q3_each" } },
              ],
            },
            { type: "string", value: "円" },
          ],
        },
      },
    ],
    solutionProgram: [
      { lineId: "q3_s1", type: "assign-variable", target: { id: "q3_total", name: "合計" }, value: { type: "number", value: "350" } },
      { lineId: "q3_s2", type: "assign-variable", target: { id: "q3_people", name: "人数" }, value: { type: "number", value: "3" } },
      {
        lineId: "q3_s3",
        type: "assign-variable",
        target: { id: "q3_each", name: "金額" },
        value: {
          operation: "function",
          id: "int",
          arg: {
            operation: "divide",
            values: [
              { operation: "variable", id: "q3_total" },
              { operation: "variable", id: "q3_people" },
            ],
          },
        },
      },
      {
        lineId: "q3_s4",
        type: "function",
        id: "show",
        arg: {
          operation: "add",
          values: [
            {
              operation: "add",
              values: [
                { type: "string", value: "1人あたり" },
                { operation: "function", id: "str", arg: { operation: "variable", id: "q3_each" } },
              ],
            },
            { type: "string", value: "円" },
          ],
        },
      },
    ],
    testCases: [
      {
        label: "合計 = 350, 人数 = 3",
        variableOverrides: {
          合計: { type: "number", value: "350" },
          人数: { type: "number", value: "3" },
        },
        expectedOutput: ["1人あたり116円"],
      },
      {
        label: "合計 = 1000, 人数 = 3",
        variableOverrides: {
          合計: { type: "number", value: "1000" },
          人数: { type: "number", value: "3" },
        },
        expectedOutput: ["1人あたり333円"],
      },
    ],
  },
  {
    id: "square-root",
    theme: "複雑なプログラム",
    title: "平方根を求める",
    difficulty: "中級",
    summary: "平方数Nの正の平方根を繰り返し計算で求めます",
    description:
      "平方数である変数「N」の正の平方根を求めて表示するプログラムを完成させましょう。現在のコードでは「x + x < N」となっているため正しい値になりません（変数名「N」はそのままにしてください）。",
    hint: "2乗を表すには「x + x」ではなく「x × x」にします。条件の「+」をクリックして「×」に変えてみましょう。",
    expectedExample: ["5（N = 25 のとき）", "7（N = 49 のとき）"],
    starterProgram: [
      { lineId: "q4_l1", type: "assign-variable", target: { id: "q4_n", name: "N" }, value: { type: "number", value: "25" } },
      { lineId: "q4_l2", type: "assign-variable", target: { id: "q4_x", name: "x" }, value: { type: "number", value: "1" } },
      {
        lineId: "q4_l3",
        type: "while",
        condition: {
          operation: "smaller",
          values: [
            {
              operation: "add",
              values: [
                { operation: "variable", id: "q4_x" },
                { operation: "variable", id: "q4_x" },
              ],
            },
            { operation: "variable", id: "q4_n" },
          ],
        },
        lines: [
          {
            lineId: "q4_l4",
            type: "reassign-variable",
            target: { id: "q4_x" },
            value: {
              operation: "add",
              values: [
                { operation: "variable", id: "q4_x" },
                { type: "number", value: "1" },
              ],
            },
          },
        ],
      },
      { lineId: "q4_l5", type: "function", id: "show", arg: { operation: "variable", id: "q4_x" } },
    ],
    solutionProgram: [
      { lineId: "q4_s1", type: "assign-variable", target: { id: "q4_n", name: "N" }, value: { type: "number", value: "25" } },
      { lineId: "q4_s2", type: "assign-variable", target: { id: "q4_x", name: "x" }, value: { type: "number", value: "1" } },
      {
        lineId: "q4_s3",
        type: "while",
        condition: {
          operation: "smaller",
          values: [
            {
              operation: "multiply",
              values: [
                { operation: "variable", id: "q4_x" },
                { operation: "variable", id: "q4_x" },
              ],
            },
            { operation: "variable", id: "q4_n" },
          ],
        },
        lines: [
          {
            lineId: "q4_s4",
            type: "reassign-variable",
            target: { id: "q4_x" },
            value: {
              operation: "add",
              values: [
                { operation: "variable", id: "q4_x" },
                { type: "number", value: "1" },
              ],
            },
          },
        ],
      },
      { lineId: "q4_s5", type: "function", id: "show", arg: { operation: "variable", id: "q4_x" } },
    ],
    testCases: [
      { label: "N = 25", variableOverrides: { N: { type: "number", value: "25" } }, expectedOutput: ["5"] },
      { label: "N = 49", variableOverrides: { N: { type: "number", value: "49" } }, expectedOutput: ["7"] },
      { label: "N = 100", variableOverrides: { N: { type: "number", value: "100" } }, expectedOutput: ["10"] },
    ],
  },
  {
    id: "prime-check",
    theme: "複雑なプログラム",
    title: "素数の判定",
    difficulty: "中級",
    summary: "2以上の整数が素数かどうかを割り算の余りで判定します",
    description:
      "2以上の整数「判定する数」が素数なら「素数です。」、素数でなければ「素数ではありません。」と表示するプログラムを完成させましょう（変数名「判定する数」はそのままにしてください）。",
    hint: "割り切れる条件は「(判定する数 % 割る数) == 0」です。現在は「!=」になっている箇所を「==」に直してみましょう。",
    expectedExample: ["素数です。（判定する数 = 7 のとき）", "素数ではありません。（判定する数 = 9 のとき）"],
    starterProgram: [
      { lineId: "q5_l1", type: "assign-variable", target: { id: "q5_num", name: "判定する数" }, value: { type: "number", value: "7" } },
      { lineId: "q5_l2", type: "assign-variable", target: { id: "q5_div", name: "割る数" }, value: { type: "number", value: "2" } },
      { lineId: "q5_l3", type: "assign-variable", target: { id: "q5_prime", name: "素数か" }, value: { type: "boolean", value: "true" } },
      {
        lineId: "q5_l4",
        type: "while",
        condition: {
          operation: "smaller",
          values: [
            { operation: "variable", id: "q5_div" },
            { operation: "variable", id: "q5_num" },
          ],
        },
        lines: [
          {
            type: "branch",
            if: {
              ifId: "q5_l5",
              condition: {
                operation: "not-equal",
                values: [
                  {
                    operation: "modulo",
                    values: [
                      { operation: "variable", id: "q5_num" },
                      { operation: "variable", id: "q5_div" },
                    ],
                  },
                  { type: "number", value: "0" },
                ],
              },
              lines: [
                { lineId: "q5_l6", type: "reassign-variable", target: { id: "q5_prime" }, value: { type: "boolean", value: "false" } },
                { lineId: "q5_l7", type: "break" },
              ],
            },
            else: {
              elseId: "q5_l8",
              lines: [
                {
                  lineId: "q5_l9",
                  type: "reassign-variable",
                  target: { id: "q5_div" },
                  value: {
                    operation: "add",
                    values: [
                      { operation: "variable", id: "q5_div" },
                      { type: "number", value: "1" },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
      {
        type: "branch",
        if: {
          ifId: "q5_l10",
          condition: { operation: "variable", id: "q5_prime" },
          lines: [
            { lineId: "q5_l11", type: "function", id: "show", arg: { type: "string", value: "素数です。" } },
          ],
        },
        else: {
          elseId: "q5_l12",
          lines: [
            { lineId: "q5_l13", type: "function", id: "show", arg: { type: "string", value: "素数ではありません。" } },
          ],
        },
      },
    ],
    solutionProgram: [
      { lineId: "q5_s1", type: "assign-variable", target: { id: "q5_num", name: "判定する数" }, value: { type: "number", value: "7" } },
      { lineId: "q5_s2", type: "assign-variable", target: { id: "q5_div", name: "割る数" }, value: { type: "number", value: "2" } },
      { lineId: "q5_s3", type: "assign-variable", target: { id: "q5_prime", name: "素数か" }, value: { type: "boolean", value: "true" } },
      {
        lineId: "q5_s4",
        type: "while",
        condition: {
          operation: "smaller",
          values: [
            { operation: "variable", id: "q5_div" },
            { operation: "variable", id: "q5_num" },
          ],
        },
        lines: [
          {
            type: "branch",
            if: {
              ifId: "q5_s5",
              condition: {
                operation: "equal",
                values: [
                  {
                    operation: "modulo",
                    values: [
                      { operation: "variable", id: "q5_num" },
                      { operation: "variable", id: "q5_div" },
                    ],
                  },
                  { type: "number", value: "0" },
                ],
              },
              lines: [
                { lineId: "q5_s6", type: "reassign-variable", target: { id: "q5_prime" }, value: { type: "boolean", value: "false" } },
                { lineId: "q5_s7", type: "break" },
              ],
            },
            else: {
              elseId: "q5_s8",
              lines: [
                {
                  lineId: "q5_s9",
                  type: "reassign-variable",
                  target: { id: "q5_div" },
                  value: {
                    operation: "add",
                    values: [
                      { operation: "variable", id: "q5_div" },
                      { type: "number", value: "1" },
                    ],
                  },
                },
              ],
            },
          },
        ],
      },
      {
        type: "branch",
        if: {
          ifId: "q5_s10",
          condition: { operation: "variable", id: "q5_prime" },
          lines: [
            { lineId: "q5_s11", type: "function", id: "show", arg: { type: "string", value: "素数です。" } },
          ],
        },
        else: {
          elseId: "q5_s12",
          lines: [
            { lineId: "q5_s13", type: "function", id: "show", arg: { type: "string", value: "素数ではありません。" } },
          ],
        },
      },
    ],
    testCases: [
      { label: "判定する数 = 7", variableOverrides: { 判定する数: { type: "number", value: "7" } }, expectedOutput: ["素数です。"] },
      { label: "判定する数 = 9", variableOverrides: { 判定する数: { type: "number", value: "9" } }, expectedOutput: ["素数ではありません。"] },
      { label: "判定する数 = 2", variableOverrides: { 判定する数: { type: "number", value: "2" } }, expectedOutput: ["素数です。"] },
      { label: "判定する数 = 15", variableOverrides: { 判定する数: { type: "number", value: "15" } }, expectedOutput: ["素数ではありません。"] },
    ],
  },
  {
    id: "fibonacci",
    theme: "複雑なプログラム",
    title: "フィボナッチ数列",
    difficulty: "上級",
    summary: "前の2つの数の和で決まる数列の最初の7項を表示します",
    description:
      "フィボナッチ数列の最初の7項（1, 1, 2, 3, 5, 8, 13）を順番に表示するプログラムを完成させましょう。ループの最後の代入に1か所バグがあります。",
    hint: "最後の行「b = a」ではせっかく計算した「次」が使われていません。右辺の「a」を「次」に変更してみましょう。",
    expectedExample: ["1", "1", "2", "3", "5", "8", "13"],
    starterProgram: [
      { lineId: "q6_l1", type: "assign-variable", target: { id: "q6_a", name: "a" }, value: { type: "number", value: "1" } },
      { lineId: "q6_l2", type: "assign-variable", target: { id: "q6_b", name: "b" }, value: { type: "number", value: "1" } },
      {
        lineId: "q6_l3",
        type: "for",
        variable: { id: "q6_i", name: "i" },
        start: { type: "number", value: "1" },
        end: { type: "number", value: "7" },
        step: { type: "number", value: "1" },
        direction: "up",
        lines: [
          { lineId: "q6_l4", type: "function", id: "show", arg: { operation: "variable", id: "q6_a" } },
          {
            lineId: "q6_l5",
            type: "assign-variable",
            target: { id: "q6_next", name: "次" },
            value: {
              operation: "add",
              values: [
                { operation: "variable", id: "q6_a" },
                { operation: "variable", id: "q6_b" },
              ],
            },
          },
          { lineId: "q6_l6", type: "reassign-variable", target: { id: "q6_a" }, value: { operation: "variable", id: "q6_b" } },
          { lineId: "q6_l7", type: "reassign-variable", target: { id: "q6_b" }, value: { operation: "variable", id: "q6_a" } },
        ],
      },
    ],
    solutionProgram: [
      { lineId: "q6_s1", type: "assign-variable", target: { id: "q6_a", name: "a" }, value: { type: "number", value: "1" } },
      { lineId: "q6_s2", type: "assign-variable", target: { id: "q6_b", name: "b" }, value: { type: "number", value: "1" } },
      {
        lineId: "q6_s3",
        type: "for",
        variable: { id: "q6_i", name: "i" },
        start: { type: "number", value: "1" },
        end: { type: "number", value: "7" },
        step: { type: "number", value: "1" },
        direction: "up",
        lines: [
          { lineId: "q6_s4", type: "function", id: "show", arg: { operation: "variable", id: "q6_a" } },
          {
            lineId: "q6_s5",
            type: "assign-variable",
            target: { id: "q6_next", name: "次" },
            value: {
              operation: "add",
              values: [
                { operation: "variable", id: "q6_a" },
                { operation: "variable", id: "q6_b" },
              ],
            },
          },
          { lineId: "q6_s6", type: "reassign-variable", target: { id: "q6_a" }, value: { operation: "variable", id: "q6_b" } },
          { lineId: "q6_s7", type: "reassign-variable", target: { id: "q6_b" }, value: { operation: "variable", id: "q6_next" } },
        ],
      },
    ],
    testCases: [
      { label: "最初の7項を表示", expectedOutput: ["1", "1", "2", "3", "5", "8", "13"] },
    ],
  },
];

export const getQuestionById = (id: string): QuestionItem | undefined => {
  return QUESTIONS.find((q) => q.id === id);
};
