import BaseSelectBlock from "./BaseSelectBlock";

type Props = {
  choices: { [id: string]: string },
  value: string,
  setValue: (value: string) => void,
  children?: React.ReactNode,
  onAddArg?: () => void,
  onRemoveArg?: () => void,
  canRemoveArg?: boolean,
}

const FunctionSelectBlock = ({
  choices,
  value,
  setValue,
  children,
  onAddArg,
  onRemoveArg,
  canRemoveArg,
}: Props) => {
  return (
    <div className="flex items-center">
      <BaseSelectBlock
        className="bg-function/10 text-function"
        type="関数"
        choices={choices}
        value={value}
        setValue={setValue}
      />
      <p className="editor-text text-xl mx-1 text-function">{"("}</p>
      <div className="flex items-center gap-2">
        {children}
      </div>
      {onAddArg && (
        <div className="flex items-center gap-1 ml-1">
          <button
            type="button"
            onClick={onAddArg}
            title="引数を追加"
            className="w-5 h-5 rounded-full bg-function/20 text-yellow-600 dark:text-function text-xs font-bold flex items-center justify-center hover:bg-function/40"
          >
            +
          </button>
          {canRemoveArg && onRemoveArg && (
            <button
              type="button"
              onClick={onRemoveArg}
              title="最後の引数を削除"
              className="w-5 h-5 rounded-full bg-danger/15 text-danger text-xs font-bold flex items-center justify-center hover:bg-danger/30"
            >
              -
            </button>
          )}
        </div>
      )}
      <p className="editor-text text-xl ml-1 text-function">{")"}</p>
    </div>
  );
}

export default FunctionSelectBlock;