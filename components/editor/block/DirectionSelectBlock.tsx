import BaseSelectBlock from "./BaseSelectBlock";

type Props = {
  choices: { [id: string]: string };
  value: string;
  setValue: (value: string) => void;
}

const DirectionSelectBlock = ({ choices, value, setValue }: Props) => {
  return (
    <BaseSelectBlock
      className="text-reserved bg-reserved/10 font-bold"
      type="方向"
      choices={choices}
      value={value}
      setValue={setValue}
    />
  );
}

export default DirectionSelectBlock;
