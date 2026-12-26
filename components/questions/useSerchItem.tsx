"use client";

import { ChangeEvent, useMemo, useState } from "react";
import QuestionsData from "./ReturnQuestionsData";

export type SearchResultItem = {
  id: string;
  title: string;
  summary: string;
  href: string;
};

const useSerchItem = () => {
  const [serchInput, setSerchInput] = useState("");

  const InputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSerchInput(e.target.value);
  };

  const expectedItems = useMemo<SearchResultItem[]>(() => {
    const query = serchInput.trim().toLowerCase();
    if (!query) return [];
    const results: SearchResultItem[] = [];
    QuestionsData.forEach((group) => {
      group.questions.forEach((q) => {
        if (
          q.title.toLowerCase().includes(query) ||
          q.summary.toLowerCase().includes(query) ||
          group.theme.toLowerCase().includes(query)
        ) {
          results.push({
            id: q.id,
            title: q.title,
            summary: q.summary,
            href: q.href,
          });
        }
      });
    });
    return results;
  }, [serchInput]);

  return {
    serchInput,
    InputChange,
    expectedItems,
  };
};

export default useSerchItem;