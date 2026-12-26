import { DNCL2Program } from "@/types/program";

export type QuestionTestCase = {
  label: string;
  variableOverrides?: Record<string, { type: "number" | "string" | "boolean"; value: string }>;
  inputs?: Array<string | number>;
  expectedOutput: string[];
};

export type QuestionItem = {
  id: string;
  theme: "プログラムの構文" | "複雑なプログラム";
  title: string;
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
    description:
      "変数 tensu が80以上ならば「合格」、そうでなければ「不合格」と表示するプログラムを完成させましょう（変数名 tensu は変更しないでください）。",
    hint: "「もし tensu < 80 ならば:」の演算子「<」を「>=」に変更してみましょう。",
    expectedExample: ["不合格（tensu = 75 のとき）", "合格（tensu = 80 のとき）"],
    starterProgram: [
      { lineId: "q1_l1", type: "assign-variable", target: { id: "q1_tensu", name: "tensu" }, value: { type: "number", value: "75" } },
      {
        type: "branch",
        if: {
          ifId: "q1_l2",
          condition: {
            operation: "smaller",
            values: [
              { operation: "variable", id: "q1_tensu" },
              { type: "number", value: "80" },
            ],
          },
          lines: [
            { lineId: "q1_l3", type: "function", id: "show", args: [{ type: "string", value: "合格" }] },
          ],
        },
        else: {
          elseId: "q1_l4",
          lines: [
            { lineId: "q1_l5", type: "function", id: "show", args: [{ type: "string", value: "不合格" }] },
          ],
        },
      },
    ],
    solutionProgram: [
      { lineId: "q1_s1", type: "assign-variable", target: { id: "q1_tensu", name: "tensu" }, value: { type: "number", value: "75" } },
      {
        type: "branch",
        if: {
          ifId: "q1_s2",
          condition: {
            operation: "bigger-equal",
            values: [
              { operation: "variable", id: "q1_tensu" },
              { type: "number", value: "80" },
            ],
          },
          lines: [
            { lineId: "q1_s3", type: "function", id: "show", args: [{ type: "string", value: "合格" }] },
          ],
        },
        else: {
          elseId: "q1_s4",
          lines: [
            { lineId: "q1_s5", type: "function", id: "show", args: [{ type: "string", value: "不合格" }] },
          ],
        },
      },
    ],
    testCases: [
      { label: "tensu = 75", variableOverrides: { tensu: { type: "number", value: "75" } }, expectedOutput: ["不合格"] },
      { label: "tensu = 80", variableOverrides: { tensu: { type: "number", value: "80" } }, expectedOutput: ["合格"] },
      { label: "tensu = 95", variableOverrides: { tensu: { type: "number", value: "95" } }, expectedOutput: ["合格"] },
    ],
  },
  {
    id: "loop-basics",
    theme: "プログラムの構文",
    title: "ループと反復",
    description:
      "順次繰り返し文を使って、配列 Data のすべての要素を先頭（添字0）から順に表示するプログラムを完成させましょう。",
    hint: "配列の添字は0から始まり、最後の添字は「要素数(Data) - 1」です。終了値の「2」を「要素数(Data) - 1」（または「4」）に変更してみましょう。",
    expectedExample: ["10", "20", "30", "40", "50"],
    starterProgram: [
      { lineId: "q2_l0", type: "assign-variable", target: { id: "q2_data", name: "Data" }, value: { type: "array", value: "10, 20, 30, 40, 50" } },
      {
        lineId: "q2_l1",
        type: "for",
        variable: { id: "q2_i", name: "i" },
        start: { type: "number", value: "0" },
        end: { type: "number", value: "2" },
        step: { type: "number", value: "1" },
        direction: "up",
        lines: [
          {
            lineId: "q2_l2",
            type: "function",
            id: "show",
            args: [{ operation: "array-access", id: "q2_data", indices: [{ operation: "variable", id: "q2_i" }] }],
          },
        ],
      },
    ],
    solutionProgram: [
      { lineId: "q2_s0", type: "assign-variable", target: { id: "q2_data", name: "Data" }, value: { type: "array", value: "10, 20, 30, 40, 50" } },
      {
        lineId: "q2_s1",
        type: "for",
        variable: { id: "q2_i", name: "i" },
        start: { type: "number", value: "0" },
        end: {
          operation: "subtract",
          values: [
            { operation: "function", id: "len", arg: { operation: "variable", id: "q2_data" } },
            { type: "number", value: "1" },
          ],
        },
        step: { type: "number", value: "1" },
        direction: "up",
        lines: [
          {
            lineId: "q2_s2",
            type: "function",
            id: "show",
            args: [{ operation: "array-access", id: "q2_data", indices: [{ operation: "variable", id: "q2_i" }] }],
          },
        ],
      },
    ],
    testCases: [
      { label: "Dataの全要素を表示", expectedOutput: ["10", "20", "30", "40", "50"] },
    ],
  },
  {
    id: "function-basics",
    theme: "プログラムの構文",
    title: "関数の基礎",
    description:
      "変数 goukei を ninzu で割った1人あたりの金額を整数（小数点以下切り捨て）で求め、「1人あたり116円」のように表示しましょう（変数名 goukei, ninzu は変更しないでください）。",
    hint: "「goukei / ninzu」の演算子を「÷」（整数の商）に変えるか、「整数(...)」関数で包んでみましょう。",
    expectedExample: ["1人あたり116円（goukei = 350, ninzu = 3 のとき）"],
    starterProgram: [
      { lineId: "q3_l1", type: "assign-variable", target: { id: "q3_goukei", name: "goukei" }, value: { type: "number", value: "350" } },
      { lineId: "q3_l2", type: "assign-variable", target: { id: "q3_ninzu", name: "ninzu" }, value: { type: "number", value: "3" } },
      {
        lineId: "q3_l3",
        type: "assign-variable",
        target: { id: "q3_kingaku", name: "kingaku" },
        value: {
          operation: "divide",
          values: [
            { operation: "variable", id: "q3_goukei" },
            { operation: "variable", id: "q3_ninzu" },
          ],
        },
      },
      {
        lineId: "q3_l4",
        type: "function",
        id: "show",
        args: [
          { type: "string", value: "1人あたり" },
          { operation: "variable", id: "q3_kingaku" },
          { type: "string", value: "円" },
        ],
      },
    ],
    solutionProgram: [
      { lineId: "q3_s1", type: "assign-variable", target: { id: "q3_goukei", name: "goukei" }, value: { type: "number", value: "350" } },
      { lineId: "q3_s2", type: "assign-variable", target: { id: "q3_ninzu", name: "ninzu" }, value: { type: "number", value: "3" } },
      {
        lineId: "q3_s3",
        type: "assign-variable",
        target: { id: "q3_kingaku", name: "kingaku" },
        value: {
          operation: "function",
          id: "int",
          arg: {
            operation: "divide",
            values: [
              { operation: "variable", id: "q3_goukei" },
              { operation: "variable", id: "q3_ninzu" },
            ],
          },
        },
      },
      {
        lineId: "q3_s4",
        type: "function",
        id: "show",
        args: [
          { type: "string", value: "1人あたり" },
          { operation: "variable", id: "q3_kingaku" },
          { type: "string", value: "円" },
        ],
      },
    ],
    testCases: [
      {
        label: "goukei = 350, ninzu = 3",
        variableOverrides: {
          goukei: { type: "number", value: "350" },
          ninzu: { type: "number", value: "3" },
        },
        expectedOutput: ["1人あたり116円"],
      },
      {
        label: "goukei = 1000, ninzu = 3",
        variableOverrides: {
          goukei: { type: "number", value: "1000" },
          ninzu: { type: "number", value: "3" },
        },
        expectedOutput: ["1人あたり333円"],
      },
    ],
  },
  {
    id: "square-root",
    theme: "複雑なプログラム",
    title: "平方根を求める",
    description:
      "平方数である変数 n の正の平方根を繰り返し文で求めて表示するプログラムを完成させましょう（変数名 n は変更しないでください）。",
    hint: "x の2乗は「x * x」（または「x ** 2」）で表します。条件式の「+」を「*」に変えてみましょう。",
    expectedExample: ["5（n = 25 のとき）", "7（n = 49 のとき）"],
    starterProgram: [
      { lineId: "q4_l1", type: "assign-variable", target: { id: "q4_n", name: "n" }, value: { type: "number", value: "25" } },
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
      { lineId: "q4_l5", type: "function", id: "show", args: [{ operation: "variable", id: "q4_x" }] },
    ],
    solutionProgram: [
      { lineId: "q4_s1", type: "assign-variable", target: { id: "q4_n", name: "n" }, value: { type: "number", value: "25" } },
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
      { lineId: "q4_s5", type: "function", id: "show", args: [{ operation: "variable", id: "q4_x" }] },
    ],
    testCases: [
      { label: "n = 25", variableOverrides: { n: { type: "number", value: "25" } }, expectedOutput: ["5"] },
      { label: "n = 49", variableOverrides: { n: { type: "number", value: "49" } }, expectedOutput: ["7"] },
      { label: "n = 100", variableOverrides: { n: { type: "number", value: "100" } }, expectedOutput: ["10"] },
    ],
  },
  {
    id: "prime-check",
    theme: "複雑なプログラム",
    title: "素数の判定",
    description:
      "2以上の整数 n が素数ならば「素数です。」、そうでなければ「素数ではありません。」と表示するプログラムを完成させましょう（変数名 n は変更しないでください）。",
    hint: "割り切れる条件は「(n % i) == 0」です。現在「!=」になっている演算子を「==」に直してみましょう。",
    expectedExample: ["素数です。（n = 7 のとき）", "素数ではありません。（n = 9 のとき）"],
    starterProgram: [
      { lineId: "q5_l1", type: "assign-variable", target: { id: "q5_n", name: "n" }, value: { type: "number", value: "7" } },
      {
        lineId: "q5_l2",
        type: "multi-assign",
        assignments: [
          { target: { id: "q5_i", name: "i" }, value: { type: "number", value: "2" } },
          { target: { id: "q5_sosu", name: "sosu" }, value: { type: "number", value: "1" } },
        ],
      },
      {
        lineId: "q5_l4",
        type: "while",
        condition: {
          operation: "and",
          values: [
            {
              operation: "smaller",
              values: [
                { operation: "variable", id: "q5_i" },
                { operation: "variable", id: "q5_n" },
              ],
            },
            {
              operation: "equal",
              values: [
                { operation: "variable", id: "q5_sosu" },
                { type: "number", value: "1" },
              ],
            },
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
                      { operation: "variable", id: "q5_n" },
                      { operation: "variable", id: "q5_i" },
                    ],
                  },
                  { type: "number", value: "0" },
                ],
              },
              lines: [
                { lineId: "q5_l6", type: "reassign-variable", target: { id: "q5_sosu" }, value: { type: "number", value: "0" } },
              ],
            },
            else: {
              elseId: "q5_l8",
              lines: [
                {
                  lineId: "q5_l9",
                  type: "reassign-variable",
                  target: { id: "q5_i" },
                  value: {
                    operation: "add",
                    values: [
                      { operation: "variable", id: "q5_i" },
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
          condition: {
            operation: "equal",
            values: [
              { operation: "variable", id: "q5_sosu" },
              { type: "number", value: "1" },
            ],
          },
          lines: [
            { lineId: "q5_l11", type: "function", id: "show", args: [{ type: "string", value: "素数です。" }] },
          ],
        },
        else: {
          elseId: "q5_l12",
          lines: [
            { lineId: "q5_l13", type: "function", id: "show", args: [{ type: "string", value: "素数ではありません。" }] },
          ],
        },
      },
    ],
    solutionProgram: [
      { lineId: "q5_s1", type: "assign-variable", target: { id: "q5_n", name: "n" }, value: { type: "number", value: "7" } },
      {
        lineId: "q5_s2",
        type: "multi-assign",
        assignments: [
          { target: { id: "q5_i", name: "i" }, value: { type: "number", value: "2" } },
          { target: { id: "q5_sosu", name: "sosu" }, value: { type: "number", value: "1" } },
        ],
      },
      {
        lineId: "q5_s4",
        type: "while",
        condition: {
          operation: "and",
          values: [
            {
              operation: "smaller",
              values: [
                { operation: "variable", id: "q5_i" },
                { operation: "variable", id: "q5_n" },
              ],
            },
            {
              operation: "equal",
              values: [
                { operation: "variable", id: "q5_sosu" },
                { type: "number", value: "1" },
              ],
            },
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
                      { operation: "variable", id: "q5_n" },
                      { operation: "variable", id: "q5_i" },
                    ],
                  },
                  { type: "number", value: "0" },
                ],
              },
              lines: [
                { lineId: "q5_s6", type: "reassign-variable", target: { id: "q5_sosu" }, value: { type: "number", value: "0" } },
              ],
            },
            else: {
              elseId: "q5_s8",
              lines: [
                {
                  lineId: "q5_s9",
                  type: "reassign-variable",
                  target: { id: "q5_i" },
                  value: {
                    operation: "add",
                    values: [
                      { operation: "variable", id: "q5_i" },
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
          condition: {
            operation: "equal",
            values: [
              { operation: "variable", id: "q5_sosu" },
              { type: "number", value: "1" },
            ],
          },
          lines: [
            { lineId: "q5_s11", type: "function", id: "show", args: [{ type: "string", value: "素数です。" }] },
          ],
        },
        else: {
          elseId: "q5_s12",
          lines: [
            { lineId: "q5_s13", type: "function", id: "show", args: [{ type: "string", value: "素数ではありません。" }] },
          ],
        },
      },
    ],
    testCases: [
      { label: "n = 7", variableOverrides: { n: { type: "number", value: "7" } }, expectedOutput: ["素数です。"] },
      { label: "n = 9", variableOverrides: { n: { type: "number", value: "9" } }, expectedOutput: ["素数ではありません。"] },
      { label: "n = 2", variableOverrides: { n: { type: "number", value: "2" } }, expectedOutput: ["素数です。"] },
      { label: "n = 15", variableOverrides: { n: { type: "number", value: "15" } }, expectedOutput: ["素数ではありません。"] },
    ],
  },
  {
    id: "fibonacci",
    theme: "複雑なプログラム",
    title: "フィボナッチ数列",
    description:
      "フィボナッチ数列の最初の7項（1, 1, 2, 3, 5, 8, 13）を順番に表示するプログラムを完成させましょう。ループの最後の代入に1か所誤りがあります。",
    hint: "最後の行「b = a」の右辺「a」を「tsugi」に変更してみましょう。",
    expectedExample: ["1", "1", "2", "3", "5", "8", "13"],
    starterProgram: [
      {
        lineId: "q6_l1",
        type: "multi-assign",
        assignments: [
          { target: { id: "q6_a", name: "a" }, value: { type: "number", value: "1" } },
          { target: { id: "q6_b", name: "b" }, value: { type: "number", value: "1" } },
        ],
      },
      {
        lineId: "q6_l3",
        type: "for",
        variable: { id: "q6_i", name: "i" },
        start: { type: "number", value: "1" },
        end: { type: "number", value: "7" },
        step: { type: "number", value: "1" },
        direction: "up",
        lines: [
          { lineId: "q6_l4", type: "function", id: "show", args: [{ operation: "variable", id: "q6_a" }] },
          {
            lineId: "q6_l5",
            type: "assign-variable",
            target: { id: "q6_tsugi", name: "tsugi" },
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
      {
        lineId: "q6_s1",
        type: "multi-assign",
        assignments: [
          { target: { id: "q6_a", name: "a" }, value: { type: "number", value: "1" } },
          { target: { id: "q6_b", name: "b" }, value: { type: "number", value: "1" } },
        ],
      },
      {
        lineId: "q6_s3",
        type: "for",
        variable: { id: "q6_i", name: "i" },
        start: { type: "number", value: "1" },
        end: { type: "number", value: "7" },
        step: { type: "number", value: "1" },
        direction: "up",
        lines: [
          { lineId: "q6_s4", type: "function", id: "show", args: [{ operation: "variable", id: "q6_a" }] },
          {
            lineId: "q6_s5",
            type: "assign-variable",
            target: { id: "q6_tsugi", name: "tsugi" },
            value: {
              operation: "add",
              values: [
                { operation: "variable", id: "q6_a" },
                { operation: "variable", id: "q6_b" },
              ],
            },
          },
          { lineId: "q6_s6", type: "reassign-variable", target: { id: "q6_a" }, value: { operation: "variable", id: "q6_b" } },
          { lineId: "q6_s7", type: "reassign-variable", target: { id: "q6_b" }, value: { operation: "variable", id: "q6_tsugi" } },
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
