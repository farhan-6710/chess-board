// One line above the board: a message, and buttons for it as children. The buttons wrap below the
// message only in the narrow panel of a phone on its side
export default function Banner({ icon: Icon, message, children }) {
  return (
    <div className="mb-2 flex min-h-14 flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border bg-card px-3 py-1 max-sm:mx-2 sm:gap-x-3">
      <Icon className="size-5 shrink-0 text-primary max-sm:hidden" />
      <p role="status" className="min-w-20 flex-1 leading-tight text-pretty max-sm:text-sm">
        {message}
      </p>
      {children && <div className="flex gap-2">{children}</div>}
    </div>
  );
}
