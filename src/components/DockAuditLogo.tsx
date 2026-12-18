interface DockAuditLogoProps {
  dark?: boolean;
  showTagline?: boolean;
}

export function DockAuditLogo({
  dark = false,
  showTagline = true,
}: DockAuditLogoProps) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        width="36"
        height="36"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-sm"
      >
        <rect width="40" height="40" rx="10" fill={dark ? "#10B981" : "#0F172A"} />
        <path
          d="M20 7L31 12.5V21.5C31 27.6 26.3 32.6 20 34C13.7 32.6 9 27.6 9 21.5V12.5L20 7Z"
          fill={dark ? "#0F172A" : "#1E293B"}
          stroke={dark ? "#0F172A" : "#10B981"}
          strokeWidth="1.75"
        />
        <path
          d="M20 11.5L26.5 14.8V21.2L20 24.5L13.5 21.2V14.8L20 11.5Z"
          stroke="#34D399"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M15.8 20.5L18.7 23.4L24.8 17.3"
          stroke="#10B981"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="flex flex-col">
        <span
          className={`text-base font-extrabold tracking-tight leading-none ${
            dark ? "text-white" : "text-slate-950"
          }`}
        >
          Dock<span className="text-emerald-500">Audit</span>
        </span>
        {showTagline && (
          <span
            className={`text-[11px] font-medium mt-0.5 ${
              dark ? "text-slate-400" : "text-slate-500"
            }`}
          >
            3PL &amp; Parcel Recovery
          </span>
        )}
      </div>
    </div>
  );
}
