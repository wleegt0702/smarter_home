import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "lucide-react";

export default function Schedules() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Schedules</h1>
        <p className="text-muted-foreground mt-2">
          View and manage device schedules
        </p>
      </div>

      <Card className="border-dashed">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Calendar className="h-8 w-8 text-muted-foreground" />
            <div>
              <CardTitle>Schedules Coming Soon</CardTitle>
              <CardDescription>
                Schedule management interface will be available in the next update
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            For now, AI agents automatically create optimized schedules. You can view them in the AI Agents tab.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
