import LineWrapper from "./LineWrapper";

const Nested = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="grid grid-cols-[auto_1fr] [&>*]:last:overflow-hidden">
      <div className="w-3 ml-4 mr-2 border-l-4 border-b-4 border-gray-300 rounded-bl-sm" />
      <LineWrapper>
        {children}
      </LineWrapper>
    </div>
  );
}

export default Nested;