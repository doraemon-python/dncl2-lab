import BaseSelectBlock from "./BaseSelectBlock";

type Props = {
  choices: { [id: string]: string };
  value: string;
  setValue: (value: string) => void;
}

const OperatorSelectBlock = ({ choices, value, setValue }: Props) => {
  return (
    <BaseSelectBlock
      className="text-gray-700 dark:text-gray-200 bg-gray-200/70 dark:bg-gray-700/70 font-bold"
      type="演算子"
      choices={choices}
      value={value}
      setValue={setValue}
    />
  );
}

export default OperatorSelectBlock;
