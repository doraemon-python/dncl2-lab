type Props = {
  value: string;
  setValue: (value: string) => void;
};

const ArrayBlock = ({ value, setValue }: Props) => {
  return (
    <label className="relative rounded-xl text-variable bg-variable/10">
      <div className="px-3 py-1 h-8 flex invisible">
        <p>[</p>
        <p className="px-[1px]">{value || " "}</p>
        <p>]</p>
      </div>
      <div className="px-3 py-1 h-8 flex absolute top-0 left-0 w-full">
        <p>[</p>
        <input
          type="text"
          className="w-full bg-transparent"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <p>]</p>
      </div>
    </label>
  );
};

export default ArrayBlock;
