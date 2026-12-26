import ProgramPreview from "./ProgramPreview";
import { SavedProgram } from "@/utils/storage";

type Props = {
  item: SavedProgram;
}

const ProgramData = ({ item }: Props) => {
  return (
    <div>
      <ProgramPreview id={item.id} title={item.title} program={item.program} />
      <p className="text-sm text-center">{item.title}</p>
    </div>
  )
}

export default ProgramData;