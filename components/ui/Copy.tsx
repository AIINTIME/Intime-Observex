const LABEL = /(\[TO CONFIRM(?: by legal)?\])/;

/** Renders text and sets the [TO CONFIRM] labels apart so they are easy to spot. */
export function Copy({ children }: { children: string }) {
  return (
    <>
      {children.split(LABEL).map((part, index) =>
        index % 2 === 1 ? (
          <span key={index} className="whitespace-nowrap rounded border border-current/40 px-1 font-semibold">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}
