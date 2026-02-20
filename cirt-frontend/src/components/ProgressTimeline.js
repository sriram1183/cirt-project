import { FaCheckCircle, FaRegCircle } from "react-icons/fa";
import { cn } from "../lib/utils";

function ProgressTimeline({ status }) {
  const steps = ["OPEN", "ASSIGNED", "IN_PROGRESS", "RESOLVED"];
  const currentIdx = steps.indexOf(status);

  return (
    <div className="flex items-center space-x-1">
      {steps.map((step, idx) => {
        const isCompleted = idx <= currentIdx;
        const isCurrent = idx === currentIdx;

        // Custom logic: OPEN is implied if anything else is active, but usually starts at OPEN.
        // If status is OPEN (idx 0), then 0 is completed (blue). 1,2,3 are gray.

        return (
          <div key={step} className="flex items-center">
            <div
              className={cn(
                "rounded-full p-1",
                isCompleted ? "text-green-500" : "text-gray-300"
              )}
              title={step}
            >
              {isCompleted ? <FaCheckCircle className="h-4 w-4" /> : <FaRegCircle className="h-4 w-4" />}
            </div>
            {idx < steps.length - 1 && (
              <div className={cn("h-1 w-4 sm:w-8 transition-colors", idx < currentIdx ? "bg-primary" : "bg-muted")} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default ProgressTimeline;
