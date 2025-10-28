import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Zap, TrendingDown, Bot, Sparkles, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";

export default function Dashboard() {
  const { data: devices, isLoading: devicesLoading } = trpc.devices.list.useQuery();
  const { data: energyCost } = trpc.energy.totalCost.useQuery({ days: 30 });
  const { data: preferences } = trpc.preferences.get.useQuery();
  
  const seedMutation = trpc.seed.createDemo.useMutation({
    onSuccess: () => {
      toast.success("Demo data created! Refresh to see your devices.");
      window.location.reload();
    },
    onError: (error) => {
      toast.error(`Failed to create demo data: ${error.message}`);
    }
  });

  const resetMutation = trpc.seed.resetDemo.useMutation({
    onSuccess: (data) => {
      toast.success(`Reset complete! ${data.devicesDeleted} devices removed, ${data.devicesCreated} new devices created.`);
      window.location.reload();
    },
    onError: (error) => {
      toast.error(`Failed to reset demo data: ${error.message}`);
    }
  });

  const optimizeMutation = trpc.agents.fullOptimization.useMutation({
    onSuccess: (data) => {
      toast.success(`Optimization complete! ${data.optimization.schedules.length} schedules created.`);
    },
    onError: (error) => {
      toast.error(`Optimization failed: ${error.message}`);
    }
  });

  const handleOptimize = () => {
    optimizeMutation.mutate();
  };

  const handleCreateDemo = () => {
    seedMutation.mutate();
  };

  const handleResetDemo = () => {
    if (confirm("This will delete all existing devices and create 27 new demo devices. Continue?")) {
      resetMutation.mutate();
    }
  };

  if (devicesLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const hasDevices = devices && devices.length > 0;
  const activeDevices = devices?.filter(d => d.status === "on").length || 0;
  const totalDevices = devices?.length || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Smart Energy Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Monitor and optimize your energy consumption with AI-powered insights
        </p>
      </div>

      {/* No devices state */}
      {!hasDevices && (
        <Card className="border-dashed">
          <CardHeader>
            <CardTitle>Get Started</CardTitle>
            <CardDescription>
              Create demo devices to explore the Smart Energy AI system
            </CardDescription>
          </CardHeader>
          <CardContent className="flex gap-3">
            <Button onClick={handleCreateDemo} disabled={seedMutation.isPending}>
              {seedMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Demo Data
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Stats Grid */}
      {hasDevices && (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Devices</CardTitle>
                <Zap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalDevices}</div>
                <p className="text-xs text-muted-foreground">
                  {activeDevices} currently active
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Cost</CardTitle>
                <TrendingDown className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${((energyCost?.totalCost || 0) / 100).toFixed(2)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Last 30 days
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Peak Hour Rate</CardTitle>
                <Sparkles className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {preferences?.peakHourRate || 30}¢
                </div>
                <p className="text-xs text-muted-foreground">
                  per kWh
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">AI Optimization</CardTitle>
                <Bot className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {preferences?.autoOptimization ? "Active" : "Inactive"}
                </div>
                <p className="text-xs text-muted-foreground">
                  Comfort: {preferences?.comfortPriority || 50}%
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>
                Manage your devices and run AI optimization
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              <Link href="/devices">
                <Button variant="outline">
                  <Zap className="mr-2 h-4 w-4" />
                  Manage Devices
                </Button>
              </Link>
              <Button 
                onClick={handleOptimize}
                disabled={optimizeMutation.isPending}
              >
                {optimizeMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                <Bot className="mr-2 h-4 w-4" />
                Run AI Optimization
              </Button>
              <Link href="/agents">
                <Button variant="outline">
                  View AI Insights
                </Button>
              </Link>
              <Button 
                variant="outline"
                onClick={handleResetDemo}
                disabled={resetMutation.isPending}
              >
                {resetMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Reset Demo Data
              </Button>
            </CardContent>
          </Card>

          {/* Recent Devices */}
          <Card>
            <CardHeader>
              <CardTitle>Your Devices</CardTitle>
              <CardDescription>
                Quick overview of your connected devices
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {devices.slice(0, 5).map((device) => (
                  <div
                    key={device.id}
                    className="flex items-center justify-between p-3 rounded-lg border"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`h-2 w-2 rounded-full ${
                        device.status === "on" ? "bg-green-500" : "bg-gray-300"
                      }`} />
                      <div>
                        <p className="font-medium">{device.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {device.type} • {device.powerRating}W
                        </p>
                      </div>
                    </div>
                    <div className="text-sm font-medium capitalize">
                      {device.status}
                    </div>
                  </div>
                ))}
              </div>
              {devices.length > 5 && (
                <Link href="/devices">
                  <Button variant="link" className="mt-4 w-full">
                    View all devices →
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
