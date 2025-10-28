import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Thermometer, Sun, Moon, Home, Clock, Sparkles, Loader2, Wind, AlertTriangle } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function Automation() {
  const { data: preferences, isLoading } = trpc.preferences.get.useQuery();
  const updateMutation = trpc.preferences.update.useMutation({
    onSuccess: () => {
      toast.success("Automation settings updated!");
    },
    onError: (error) => {
      toast.error("Failed to update settings: " + error.message);
    }
  });

  const [targetTemp, setTargetTemp] = useState(24);
  const [arriveHomeTime, setArriveHomeTime] = useState("18:00");
  const [preCoolingEnabled, setPreCoolingEnabled] = useState(true);
  const [autoLightingEnabled, setAutoLightingEnabled] = useState(true);
  const [occupancyDetection, setOccupancyDetection] = useState(true);
  const [sunriseSunset, setSunriseSunset] = useState<{ sunrise: string; sunset: string } | null>(null);
  const [autoPurifierEnabled, setAutoPurifierEnabled] = useState(true);
  const [airQualityThreshold, setAirQualityThreshold] = useState(50);

  const { data: airQuality } = trpc.weather.airQuality.useQuery();
  const { data: weather } = trpc.weather.current.useQuery();
  const { data: sunTimes } = trpc.weather.sunTimes.useQuery();

  useEffect(() => {
    if (preferences) {
      setTargetTemp(preferences.targetAcTemp || 24);
      setArriveHomeTime(preferences.arriveHomeTime || "18:00");
      setPreCoolingEnabled(preferences.preCoolingEnabled === 1);
      setAutoLightingEnabled(preferences.autoLightingEnabled === 1);
      setOccupancyDetection(preferences.occupancyDetection === 1);
      setAutoPurifierEnabled(preferences.autoPurifierEnabled === 1);
      setAirQualityThreshold(preferences.airQualityThreshold || 50);
    }
  }, [preferences]);

  const fetchSunriseSunset = async (lat: string, lon: string) => {
    try {
      const response = await fetch(
        `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lon}&formatted=0`
      );
      const data = await response.json();
      if (data.status === "OK") {
        const sunrise = new Date(data.results.sunrise).toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit',
          hour12: false 
        });
        const sunset = new Date(data.results.sunset).toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit',
          hour12: false 
        });
        setSunriseSunset({ sunrise, sunset });
      }
    } catch (error) {
      console.error("Failed to fetch sunrise/sunset data:", error);
    }
  };

  const handleSave = () => {
    if (targetTemp > 27) {
      toast.error("Target temperature must be 27°C or below for energy efficiency!");
      return;
    }

    updateMutation.mutate({
      targetAcTemp: targetTemp,
      arriveHomeTime,
      preCoolingEnabled: preCoolingEnabled ? 1 : 0,
      autoLightingEnabled: autoLightingEnabled ? 1 : 0,
      occupancyDetection: occupancyDetection ? 1 : 0,
      autoPurifierEnabled: autoPurifierEnabled ? 1 : 0,
      airQualityThreshold: airQualityThreshold,
    });
  };

  const calculatePreCoolingTime = () => {
    if (!arriveHomeTime) return "N/A";
    const [hours, minutes] = arriveHomeTime.split(':').map(Number);
    // Assume 30 minutes pre-cooling time
    const preCoolMinutes = minutes - 30;
    const preCoolHours = preCoolMinutes < 0 ? hours - 1 : hours;
    const adjustedMinutes = preCoolMinutes < 0 ? 60 + preCoolMinutes : preCoolMinutes;
    return `${String(preCoolHours).padStart(2, '0')}:${String(adjustedMinutes).padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Smart Automation</h1>
        <p className="text-muted-foreground mt-2">
          Configure intelligent automation for air conditioning and lighting
        </p>
      </div>

      {/* Smart Air Conditioning */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Thermometer className="h-5 w-5 text-blue-600" />
            <CardTitle>Smart Air Conditioning</CardTitle>
          </div>
          <CardDescription>
            AI-powered temperature control with pre-cooling before you arrive home
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="targetTemp">Target Temperature (°C)</Label>
              <div className="flex items-center gap-4">
                <Input
                  id="targetTemp"
                  type="number"
                  min="18"
                  max="27"
                  value={targetTemp}
                  onChange={(e) => setTargetTemp(Number(e.target.value))}
                  className="w-24"
                />
                <span className="text-sm text-muted-foreground">
                  Maximum 27°C for energy efficiency
                </span>
              </div>
              {targetTemp > 27 && (
                <p className="text-sm text-red-600">⚠️ Temperature exceeds recommended maximum</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="arriveHome">Arrive Home Time</Label>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <Input
                  id="arriveHome"
                  type="time"
                  value={arriveHomeTime}
                  onChange={(e) => setArriveHomeTime(e.target.value)}
                  className="w-32"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/50">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                <span className="font-medium">Pre-Cooling</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Automatically turn on AC 30 minutes before arrival
              </p>
            </div>
            <Switch
              checked={preCoolingEnabled}
              onCheckedChange={setPreCoolingEnabled}
            />
          </div>

          {preCoolingEnabled && (
            <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
              <div className="flex items-start gap-3">
                <Sparkles className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-medium text-blue-900 dark:text-blue-100">
                    AI Recommendation
                  </p>
                  <p className="text-sm text-blue-800 dark:text-blue-200 mt-1">
                    Based on your target temperature of {targetTemp}°C and arrival time of {arriveHomeTime}, 
                    the AC will automatically turn on at <strong>{calculatePreCoolingTime()}</strong> to 
                    ensure optimal comfort when you arrive home.
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Smart Air Quality Control */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Wind className="h-5 w-5 text-purple-600" />
            <CardTitle>Smart Air Quality Control</CardTitle>
          </div>
          <CardDescription>
            Automatic air purifier control based on Singapore's real-time PSI/PM2.5 readings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Current Air Quality */}
          <div className="p-4 rounded-lg border bg-muted/50">
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Current PSI</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold">{airQuality?.psi.national || '--'}</span>
                  <span className={`text-xs font-medium px-2 py-1 rounded ${
                    airQuality?.status === 'Good' ? 'bg-green-100 text-green-800' :
                    airQuality?.status === 'Moderate' ? 'bg-yellow-100 text-yellow-800' :
                    airQuality?.status === 'Unhealthy' ? 'bg-orange-100 text-orange-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {airQuality?.status || 'Loading...'}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">PM2.5 Level</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold">{airQuality?.pm25.central || '--'}</span>
                  <span className="text-sm text-muted-foreground">μg/m³</span>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Temperature</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold">{weather?.temperature || '--'}</span>
                  <span className="text-sm text-muted-foreground">°C</span>
                </div>
              </div>
            </div>
          </div>

          {/* Auto Purifier Settings */}
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/50">
              <div className="space-y-1">
                <span className="font-medium">Auto Air Purifier</span>
                <p className="text-sm text-muted-foreground">
                  Automatically turn on purifier when air quality is poor
                </p>
              </div>
              <Switch
                checked={autoPurifierEnabled}
                onCheckedChange={setAutoPurifierEnabled}
              />
            </div>

            {autoPurifierEnabled && (
              <div className="space-y-2">
                <Label htmlFor="airQualityThreshold">PSI Threshold</Label>
                <div className="flex items-center gap-4">
                  <Input
                    id="airQualityThreshold"
                    type="number"
                    min="0"
                    max="300"
                    value={airQualityThreshold}
                    onChange={(e) => setAirQualityThreshold(Number(e.target.value))}
                    className="w-24"
                  />
                  <span className="text-sm text-muted-foreground">
                    Turn on purifier when PSI exceeds this value
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Recommended: 50 (Moderate) or 100 (Unhealthy)
                </p>
              </div>
            )}
          </div>

          {/* Health Advisory */}
          {airQuality && airQuality.psi.national > 50 && (
            <div className={`p-4 rounded-lg ${
              airQuality.status === 'Unhealthy' || airQuality.status === 'Very Unhealthy' || airQuality.status === 'Hazardous'
                ? 'bg-red-50 dark:bg-red-950'
                : 'bg-yellow-50 dark:bg-yellow-950'
            }`}>
              <div className="flex items-start gap-3">
                <AlertTriangle className={`h-5 w-5 mt-0.5 ${
                  airQuality.status === 'Unhealthy' || airQuality.status === 'Very Unhealthy' || airQuality.status === 'Hazardous'
                    ? 'text-red-600'
                    : 'text-yellow-600'
                }`} />
                <div>
                  <p className={`font-medium ${
                    airQuality.status === 'Unhealthy' || airQuality.status === 'Very Unhealthy' || airQuality.status === 'Hazardous'
                      ? 'text-red-900 dark:text-red-100'
                      : 'text-yellow-900 dark:text-yellow-100'
                  }`}>
                    Health Advisory
                  </p>
                  <p className={`text-sm mt-1 ${
                    airQuality.status === 'Unhealthy' || airQuality.status === 'Very Unhealthy' || airQuality.status === 'Hazardous'
                      ? 'text-red-800 dark:text-red-200'
                      : 'text-yellow-800 dark:text-yellow-200'
                  }`}>
                    {airQuality.healthAdvice}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* AI Recommendation */}
          {autoPurifierEnabled && airQuality && (
            <div className="p-4 bg-purple-50 dark:bg-purple-950 rounded-lg">
              <div className="flex items-start gap-3">
                <Sparkles className="h-5 w-5 text-purple-600 mt-0.5" />
                <div>
                  <p className="font-medium text-purple-900 dark:text-purple-100">
                    AI Air Quality Management
                  </p>
                  <p className="text-sm text-purple-800 dark:text-purple-200 mt-1">
                    {airQuality.psi.national > airQualityThreshold
                      ? `Current PSI (${airQuality.psi.national}) exceeds your threshold (${airQualityThreshold}). Air purifier will be turned on automatically${occupancyDetection ? ' when someone is home' : ''}.`
                      : `Air quality is currently good (PSI: ${airQuality.psi.national}). Air purifier will remain off to save energy.`
                    }
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Smart Lighting */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sun className="h-5 w-5 text-yellow-600" />
            <CardTitle>Smart Lighting</CardTitle>
          </div>
          <CardDescription>
            Automatic lighting control based on sunrise/sunset and occupancy
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/50">
            <div className="space-y-1">
              <span className="font-medium">Auto Lighting</span>
              <p className="text-sm text-muted-foreground">
                Control lights based on natural daylight
              </p>
            </div>
            <Switch
              checked={autoLightingEnabled}
              onCheckedChange={setAutoLightingEnabled}
            />
          </div>

          <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/50">
            <div className="space-y-1">
              <span className="font-medium">Occupancy Detection</span>
              <p className="text-sm text-muted-foreground">
                Only turn on lights when someone is home
              </p>
            </div>
            <Switch
              checked={occupancyDetection}
              onCheckedChange={setOccupancyDetection}
            />
          </div>

          {sunTimes && autoLightingEnabled && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="p-4 rounded-lg border">
                <div className="flex items-center gap-2 mb-2">
                  <Sun className="h-4 w-4 text-yellow-600" />
                  <span className="font-medium">Sunrise</span>
                </div>
                <p className="text-2xl font-bold">{sunTimes.sunrise}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Lights will turn off automatically
                </p>
              </div>

              <div className="p-4 rounded-lg border">
                <div className="flex items-center gap-2 mb-2">
                  <Moon className="h-4 w-4 text-blue-600" />
                  <span className="font-medium">Sunset</span>
                </div>
                <p className="text-2xl font-bold">{sunTimes.sunset}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {occupancyDetection 
                    ? "Lights will turn on if someone is home"
                    : "Lights will turn on automatically"
                  }
                </p>
              </div>
            </div>
          )}

          {autoLightingEnabled && (
            <div className="p-4 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
              <div className="flex items-start gap-3">
                <Sparkles className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div>
                  <p className="font-medium text-yellow-900 dark:text-yellow-100">
                    AI Smart Lighting
                  </p>
                  <p className="text-sm text-yellow-800 dark:text-yellow-200 mt-1">
                    The AI will automatically adjust lighting schedules based on sunrise ({sunTimes?.sunrise || 'loading...'}) 
                    and sunset ({sunTimes?.sunset || 'loading...'}) times.
                    {occupancyDetection && " Lights will only activate when occupancy is detected to save energy."}
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button 
          onClick={handleSave} 
          disabled={updateMutation.isPending}
          size="lg"
        >
          {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Automation Settings
        </Button>
      </div>
    </div>
  );
}
