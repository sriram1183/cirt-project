import { Card, CardContent } from "./ui/Card";
import { cn } from "../lib/utils";

function StatCard({ title, value, icon, className }) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardContent className="p-6 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <h3 className="text-2xl font-bold tracking-tight mt-2">{value}</h3>
        </div>
        {icon && (
          <div className="p-3 bg-primary/10 rounded-full text-primary">
            {icon}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default StatCard;
