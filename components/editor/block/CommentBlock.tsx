type Props = {
  value: string;
  setValue: (value: string) => void;
};

const CommentBlock = ({ value, setValue }: Props) => {
  return (
    <label className="relative rounded-xl text-green-700 dark:text-green-300 bg-green-300/30">
      <div className="px-3 py-1 h-8 flex invisible">
        <p># </p>
        <p className="px-[1px]">{value || " "}</p>
      </div>
      <div className="px-3 py-1 h-8 flex absolute top-0 left-0 w-full">
        <p className="mr-1">#</p>
        <input
          type="text"
          className="w-full bg-transparent"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </div>
    </label>
  );
};

export default CommentBlock;
