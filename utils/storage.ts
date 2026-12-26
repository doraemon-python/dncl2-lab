import { DNCL2Program } from "@/types/program";
import defaultPrimeProgram from "@/const/program";
import generateRandomId from "@/functions/generateRandomId";
import { createLineId, cloneProgram } from "@/functions/programMutator";

export type SavedProgram = {
    id: string;
    title: string;
    program: DNCL2Program;
    updatedAt: number;
};

const PROGRAMS_KEY = "dncl2_lab_programs_v1";
const SOLVED_KEY = "dncl2_lab_solved_questions_v1";
const THEME_KEY = "dncl2_lab_theme_v1";

const buildDefaultPrograms = (): SavedProgram[] => {
    const now = Date.now();
    const sumProgram: DNCL2Program = [
        { lineId: createLineId(), type: "assign-variable", target: { id: "v_sum", name: "合計" }, value: { type: "number", value: "0" } },
        {
            lineId: createLineId(),
            type: "for",
            variable: { id: "v_i", name: "i" },
            start: { type: "number", value: "1" },
            end: { type: "number", value: "10" },
            step: { type: "number", value: "1" },
            direction: "up",
            lines: [
                {
                    lineId: createLineId(),
                    type: "reassign-variable",
                    target: { id: "v_sum" },
                    value: {
                        operation: "add",
                        values: [
                            { operation: "variable", id: "v_sum" },
                            { operation: "variable", id: "v_i" },
                        ],
                    },
                },
            ],
        },
        {
            lineId: createLineId(),
            type: "function",
            id: "show",
            arg: {
                operation: "add",
                values: [
                    { type: "string", value: "1から10の合計は " },
                    { operation: "function", id: "str", arg: { operation: "variable", id: "v_sum" } },
                ],
            },
        },
    ];

    const gradeProgram: DNCL2Program = [
        { lineId: createLineId(), type: "assign-variable", target: { id: "v_score", name: "点数" }, value: { type: "number", value: "85" } },
        {
            type: "branch",
            if: {
                ifId: createLineId(),
                condition: {
                    operation: "bigger-equal",
                    values: [
                        { operation: "variable", id: "v_score" },
                        { type: "number", value: "80" },
                    ],
                },
                lines: [
                    { lineId: createLineId(), type: "function", id: "show", arg: { type: "string", value: "評価: A（優秀）" } },
                ],
            },
            elif: [
                {
                    elifId: createLineId(),
                    condition: {
                        operation: "bigger-equal",
                        values: [
                            { operation: "variable", id: "v_score" },
                            { type: "number", value: "60" },
                        ],
                    },
                    lines: [
                        { lineId: createLineId(), type: "function", id: "show", arg: { type: "string", value: "評価: B（合格）" } },
                    ],
                },
            ],
            else: {
                elseId: createLineId(),
                lines: [
                    { lineId: createLineId(), type: "function", id: "show", arg: { type: "string", value: "評価: C（再挑戦）" } },
                ],
            },
        },
    ];

    return [
        {
            id: "sample-prime",
            title: "素数判定サンプル",
            program: cloneProgram(defaultPrimeProgram),
            updatedAt: now,
        },
        {
            id: "sample-sum",
            title: "1から10までの合計",
            program: sumProgram,
            updatedAt: now - 1000,
        },
        {
            id: "sample-grade",
            title: "点数の評価判定",
            program: gradeProgram,
            updatedAt: now - 2000,
        },
    ];
};

const isBrowser = () => typeof window !== "undefined";

export const getSavedPrograms = (): SavedProgram[] => {
    if (!isBrowser()) return [];
    try {
        const raw = window.localStorage.getItem(PROGRAMS_KEY);
        if (!raw) {
            const defaults = buildDefaultPrograms();
            window.localStorage.setItem(PROGRAMS_KEY, JSON.stringify(defaults));
            return defaults;
        }
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed;
    } catch {
        return [];
    }
};

export const getSavedProgramById = (id: string): SavedProgram | undefined => {
    return getSavedPrograms().find((p) => p.id === id);
};

export const saveProgram = (entry: Omit<SavedProgram, "updatedAt">): SavedProgram => {
    const programs = getSavedPrograms();
    const updated: SavedProgram = {
        ...entry,
        program: cloneProgram(entry.program),
        updatedAt: Date.now(),
    };
    const index = programs.findIndex((p) => p.id === entry.id);
    if (index >= 0) {
        programs[index] = updated;
    } else {
        programs.unshift(updated);
    }
    if (isBrowser()) {
        window.localStorage.setItem(PROGRAMS_KEY, JSON.stringify(programs));
    }
    return updated;
};

export const deleteSavedProgram = (id: string): SavedProgram[] => {
    const programs = getSavedPrograms().filter((p) => p.id !== id);
    if (isBrowser()) {
        window.localStorage.setItem(PROGRAMS_KEY, JSON.stringify(programs));
    }
    return programs;
};

export const createProgramId = () => "prog_" + generateRandomId(10);

export const createStarterProgram = (): DNCL2Program => [
    {
        lineId: createLineId(),
        type: "function",
        id: "show",
        arg: { type: "string", value: "こんにちは、DNCL2!" },
    },
];

export const getSolvedQuestionIds = (): string[] => {
    if (!isBrowser()) return [];
    try {
        const raw = window.localStorage.getItem(SOLVED_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
};

export const markQuestionSolved = (questionId: string): string[] => {
    const solved = new Set(getSolvedQuestionIds());
    solved.add(questionId);
    const list = Array.from(solved);
    if (isBrowser()) {
        window.localStorage.setItem(SOLVED_KEY, JSON.stringify(list));
    }
    return list;
};

export const getSavedTheme = (): "light" | "dark" => {
    if (!isBrowser()) return "light";
    const saved = window.localStorage.getItem(THEME_KEY);
    return saved === "dark" ? "dark" : "light";
};

export const saveTheme = (theme: "light" | "dark") => {
    if (!isBrowser()) return;
    window.localStorage.setItem(THEME_KEY, theme);
};
