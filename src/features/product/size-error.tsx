/** Clear "choose a size first" warning: tinted box, icon, bold text, gentle shake. */
export function SizeError({ id, message }: { id: string; message: string }) {
  return (
    <p
      id={id}
      role="alert"
      className="shake flex items-center gap-10 rounded-field border border-danger/40 bg-danger-soft px-14 py-10 text-sm font-bold text-danger"
    >
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="shrink-0">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7.5v5.5M12 16.5v.01" />
      </svg>
      {message}
    </p>
  );
}
