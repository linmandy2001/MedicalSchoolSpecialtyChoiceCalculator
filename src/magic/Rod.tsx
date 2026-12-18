/**
 * Rod of Asclepius: a single snake around a staff, the traditional symbol of
 * medicine shared by MD and DO physicians. Drawn in a 24x24 box.
 */
export function Rod({ className = "", title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} fill="none">
      {title && <title>{title}</title>}
      <path d="M12 3.2v18.3" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      <path
        d="M10.4 5.2c-2.6.3-2.7 2.7 0 3.1l3.4.6c2.8.5 2.7 3.1 0 3.4l-3.4.5c-2.7.5-2.6 3 0 3.4l2.8.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M10.4 5.2c.9-.9 2.6-.9 3.2.1-.7.6-2 .8-3.2-.1Z" fill="currentColor" />
    </svg>
  );
}

/** Small pill saying the app is for both MD and DO students. */
export function MdDoBadge({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-neutral-700 ring-1 ring-black/5 backdrop-blur ${className}`}>
      <Rod className="h-3.5 w-3.5 text-teal-700" />
      For MD &amp; DO students
    </span>
  );
}
