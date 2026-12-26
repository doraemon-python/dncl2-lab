"use client";

import QuestionsData from "./ReturnQuestionsData";
import PreparedQuestion from "./PreparedQuestion";

type Props = {
  theme: string;
  solvedIds: string[];
};

const ClassifyQuestions = ({ theme, solvedIds }: Props) => {
  return (
    <div className="mt-8">
      <p className="px-2 mb-2 font-bold">{theme}</p>
      <div className="bg-2 rounded-2xl p-4 flex flex-col gap-2.5 shadow-md">
        {QuestionsData.map((group) =>
          group.theme === theme
            ? group.questions.map((item) => (
                <PreparedQuestion
                  key={item.id}
                  href={item.href}
                  title={item.title}
                  summary={item.summary}
                  difficulty={item.difficulty}
                  solved={solvedIds.includes(item.id)}
                >
                  {item.children}
                </PreparedQuestion>
              ))
            : null
        )}
      </div>
    </div>
  );
};

export default ClassifyQuestions;