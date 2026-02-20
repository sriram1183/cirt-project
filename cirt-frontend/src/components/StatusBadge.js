import { cn } from "../lib/utils";

function StatusBadge({ status, className }) {
  const styles = {
    NEW: "bg-sky-100 text-sky-700 border-sky-200",
    OPEN: "bg-sky-100 text-sky-700 border-sky-200",
    ASSIGNED: "bg-indigo-100 text-indigo-700 border-indigo-200",
    IN_PROGRESS: "bg-amber-100 text-amber-700 border-amber-200",
    RESOLVED: "bg-emerald-100 text-emerald-700 border-emerald-200",
    CLOSED: "bg-slate-100 text-slate-600 border-slate-200",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        styles[status] || "bg-gray-100 text-gray-800 border-gray-200",
        className
      )}
    >
      {status ? status.replace("_", " ") : "UNKNOWN"}
    </span>
  );
}

export default StatusBadge;
