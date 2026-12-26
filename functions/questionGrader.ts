import { DNCL2Program } from "@/types/program";
import { QuestionItem } from "@/const/questions";
import { cloneProgram } from "@/functions/programMutator";
import ProgramRunner from "@/functions/programRanner";

export type CaseGradeResult = {
  label: string;
  passed: boolean;
  expected: string[];
  actual: string[];
  error?: string;
};

export type GradeResult = {
  allPassed: boolean;
  cases: CaseGradeResult[];
};

const applyOverrides = (
  program: DNCL2Program,
  overrides?: Record<string, { type: "number" | "string" | "boolean"; value: string }>
): DNCL2Program => {
  const copy = cloneProgram(program);
  if (!overrides) return copy;
  const applied = new Set<string>();
  for (const line of copy) {
    if (line.type === "assign-variable") {
      const override = overrides[line.target.name];
      if (override && !applied.has(line.target.name)) {
        line.value = { ...override };
        applied.add(line.target.name);
      }
    } else if (line.type === "multi-assign") {
      for (const item of line.assignments) {
        const override = overrides[item.target.name];
        if (override && !applied.has(item.target.name)) {
          item.value = { ...override };
          applied.add(item.target.name);
        }
      }
    }
  }
  return copy;
};

export const gradeQuestion = (program: DNCL2Program, question: QuestionItem): GradeResult => {
  const cases: CaseGradeResult[] = question.testCases.map((tc) => {
    const testProgram = applyOverrides(program, tc.variableOverrides);
    const runner = new ProgramRunner({ inputs: tc.inputs });
    try {
      runner.run(testProgram);
      const actual = runner.result.filter((r) => r.type === "log").map((r) => r.text);
      const passed =
        actual.length === tc.expectedOutput.length &&
        actual.every((val, idx) => val === tc.expectedOutput[idx]);
      return {
        label: tc.label,
        passed,
        expected: tc.expectedOutput,
        actual,
      };
    } catch (e: any) {
      return {
        label: tc.label,
        passed: false,
        expected: tc.expectedOutput,
        actual: runner.result.filter((r) => r.type === "log").map((r) => r.text),
        error: e?.message || "実行エラーが発生しました。",
      };
    }
  });

  return {
    allPassed: cases.every((c) => c.passed),
    cases,
  };
};
