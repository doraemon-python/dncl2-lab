type Props = {
  type?: "変数" | "関数" | "演算子" | "方向";
  className: string;
  choices: { [id: string]: string };
  value: string;
  setValue: (value: string) => void;
}

const BaseSelectBlock = ({ type, className, choices, value, setValue }: Props) => {
  const onChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setValue(e.target.value);
  }

  return (
    <label className={"relative flex items-center pl-3 py-1 rounded-xl outline outline-[1px] cursor-pointer " + className}>
      <p>{value in choices ? choices[value] : `削除された${type || "値"}`}</p>
      <svg className="w-5 h-5 mx-1 shrink-0"
        viewBox="0 0 24 24" fill="currentColor">
        <path d="M7 10l5 5 5-5z" />
      </svg>
      <select
        onChange={onChange}
        value={value}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-black bg-white"
      >
        {!(value in choices) && (
          <option value={value} disabled>{`削除された${type || "値"}`}</option>
        )}
        {Object.keys(choices).map(id => (
          <option key={id} value={id}>{choices[id]}</option>
        ))}
      </select>
    </label>
  );
}

export default BaseSelectBlock;