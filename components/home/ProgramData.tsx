import ProgramPreview from "./ProgramPreview";
import { SavedProgram } from "@/utils/storage";

type Props = {
  item: SavedProgram;
  onDelete: (id: string) => void;
};

const ProgramData = ({ item, onDelete }: Props) => {
  return (
    <div className="relative group">
      <ProgramPreview id={item.id} title={item.title} program={item.program} />
      <div className="mt-1.5 flex items-center justify-between gap-1 px-0.5">
        <p className="text-xs sm:text-sm font-medium truncate flex-grow text-center">
          {item.title}
        </p>
        <button
          type="button"
          onClick={() => onDelete(item.id)}
          title={`「${item.title}」を削除`}
          aria-label={`「${item.title}」を削除`}
          className="text-gray-400 hover:text-danger p-0.5 rounded-full transition-colors shrink-0"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default ProgramData;