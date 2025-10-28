import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Zap, TrendingDown, Bot, Sparkles, Loader2, Leaf, TrendingUp, ArrowUpRight, ArrowDownRight, Cloud, Droplets, Wind } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";

export default function Dashboard() {
  const { data: devices, isLoading: devicesLoading } = trpc.devices.list.useQuery();
  const { data: energyCost } = trpc.energy.totalCost.useQuery({ days: 30 });
  const { data: energyStats } = trpc.energy.stats.useQuery({ days: 30 });
  const { data: monthlyComparison } = trpc.energy.monthlyComparison.useQuery();
  const { data: preferences } = trpc.preferences.get.useQuery();
  const { data: airQuality } = trpc.weather.airQuality.useQuery();
  const { data: weather } = trpc.weather.current.useQuery();
  
  const seedMutation = trpc.seed.createDemo.useMutation({
    onSuccess: (data) => {
      const message = data.devicesDeleted > 0 
        ? `Reset complete! ${data.devicesDeleted} devices removed, ${data.devicesCreated} new devices created.`
        : `Demo data created! ${data.devicesCreated} devices added.`;
      toast.success(message);
      window.location.reload();
    },
    onError: (error) => {
      toast.error(`Failed to create demo data: ${error.message}`);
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
    const message = hasDevices
      ? "This will reset all devices and create 27 new demo devices. Continue?"
      : "This will create 27 demo devices. Continue?";
    if (confirm(message)) {
      seedMutation.mutate();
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
          <CardContent>
            <Button onClick={handleCreateDemo} disabled={seedMutation.isPending}>
              {seedMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Demo Data (27 Devices)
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
                  ${((energyCost?.cost || 0) / 100).toFixed(2)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Last 30 days
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Carbon Emissions</CardTitle>
                <Leaf className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {energyStats?.carbonEmissionKg.toFixed(1) || 0} kg
                </div>
                <p className="text-xs text-muted-foreground">
                  CO₂ last 30 days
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

          {/* Environmental Conditions */}
          <Card>
            <CardHeader>
              <CardTitle>Environmental Conditions</CardTitle>
              <CardDescription>
                Real-time air quality and weather for Singapore
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="flex items-start gap-3">
                  <Wind className="h-5 w-5 text-muted-foreground mt-1" />
                  <div>
                    <p className="text-sm font-medium">Air Quality</p>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-2xl font-bold">{airQuality?.psi.national || '--'}</span>
                      <span className="text-sm text-muted-foreground">PSI</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded ${
                        airQuality?.status === 'Good' ? 'bg-green-100 text-green-800' :
                        airQuality?.status === 'Moderate' ? 'bg-yellow-100 text-yellow-800' :
                        airQuality?.status === 'Unhealthy' ? 'bg-orange-100 text-orange-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {airQuality?.status || 'Loading...'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Cloud className="h-5 w-5 text-muted-foreground mt-1" />
                  <div>
                    <p className="text-sm font-medium">Temperature</p>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-2xl font-bold">{weather?.temperature || '--'}</span>
                      <span className="text-sm text-muted-foreground">°C</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {weather?.forecast || 'Loading...'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Droplets className="h-5 w-5 text-muted-foreground mt-1" />
                  <div>
                    <p className="text-sm font-medium">Humidity</p>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-2xl font-bold">{weather?.humidity || '--'}</span>
                      <span className="text-sm text-muted-foreground">%</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {airQuality?.status === 'Unhealthy' || airQuality?.status === 'Very Unhealthy' || airQuality?.status === 'Hazardous'
                        ? 'Air purifier recommended'
                        : 'Air quality good'}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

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
                onClick={handleCreateDemo}
                disabled={seedMutation.isPending}
              >
                {seedMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Reset Demo Data (27 Devices)
              </Button>
            </CardContent>
          </Card>

          {/* Monthly Comparison */}
          {monthlyComparison && monthlyComparison.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Month-on-Month Trends</CardTitle>
                <CardDescription>
                  Track your energy consumption and carbon footprint over time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {monthlyComparison.map((month, index) => {
                    const prevMonth = index > 0 ? monthlyComparison[index - 1] : null;
                    const costChange = prevMonth 
                      ? ((month.totalCost - prevMonth.totalCost) / prevMonth.totalCost * 100)
                      : 0;
                    const carbonChange = prevMonth
                      ? ((month.carbonEmissionKg - prevMonth.carbonEmissionKg) / prevMonth.carbonEmissionKg * 100)
                      : 0;
                    
                    return (
                      <div key={month.month} className="flex items-center justify-between p-4 rounded-lg border">
                        <div>
                          <p className="font-semibold text-lg">{month.month}</p>
                          <div className="flex gap-4 mt-2 text-sm">
                            <div>
                              <span className="text-muted-foreground">Cost: </span>
                              <span className="font-medium">${(month.totalCost / 100).toFixed(2)}</span>
                              {prevMonth && (
                                <span className={`ml-2 inline-flex items-center text-xs ${
                                  costChange < 0 ? 'text-green-600' : 'text-red-600'
                                }`}>
                                  {costChange < 0 ? <ArrowDownRight className="h-3 w-3 mr-1" /> : <ArrowUpRight className="h-3 w-3 mr-1" />}
                                  {Math.abs(costChange).toFixed(1)}%
                                </span>
                              )}
                            </div>
                            <div>
                              <span className="text-muted-foreground">CO₂: </span>
                              <span className="font-medium">{month.carbonEmissionKg.toFixed(1)} kg</span>
                              {prevMonth && (
                                <span className={`ml-2 inline-flex items-center text-xs ${
                                  carbonChange < 0 ? 'text-green-600' : 'text-red-600'
                                }`}>
                                  {carbonChange < 0 ? <ArrowDownRight className="h-3 w-3 mr-1" /> : <ArrowUpRight className="h-3 w-3 mr-1" />}
                                  {Math.abs(carbonChange).toFixed(1)}%
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">Energy</p>
                          <p className="font-semibold">{month.totalKwh.toFixed(1)} kWh</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                  <p className="text-sm text-green-800 dark:text-green-200">
                    <Leaf className="inline h-4 w-4 mr-1" />
                    <strong>Environmental Impact:</strong> Your monthly emissions are equivalent to driving{' '}
                    {((energyStats?.carbonEmissionKg || 0) * 2.5).toFixed(0)} km in a car.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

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
