import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Loader2, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function Settings() {
  const { data: preferences, isLoading } = trpc.preferences.get.useQuery();
  const [formData, setFormData] = useState({
    peakHourRate: 30,
    offPeakHourRate: 15,
    peakHoursStart: "18:00",
    peakHoursEnd: "22:00",
    autoOptimization: 1,
    comfortPriority: 50
  });

  useEffect(() => {
    if (preferences) {
      setFormData({
        peakHourRate: preferences.peakHourRate,
        offPeakHourRate: preferences.offPeakHourRate,
        peakHoursStart: preferences.peakHoursStart,
        peakHoursEnd: preferences.peakHoursEnd,
        autoOptimization: preferences.autoOptimization,
        comfortPriority: preferences.comfortPriority
      });
    }
  }, [preferences]);

  const utils = trpc.useUtils();
  const updateMutation = trpc.preferences.update.useMutation({
    onSuccess: () => {
      toast.success("Preferences updated successfully!");
      utils.preferences.get.invalidate();
    },
    onError: (error) => {
      toast.error(`Failed to update preferences: ${error.message}`);
    }
  });

  const handleSave = () => {
    updateMutation.mutate(formData);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-2">
          Configure your energy optimization preferences
        </p>
      </div>

      {/* Electricity Rates */}
      <Card>
        <CardHeader>
          <CardTitle>Electricity Rates</CardTitle>
          <CardDescription>
            Set your electricity pricing for cost optimization
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="peakRate">Peak Hour Rate (¢/kWh)</Label>
              <Input
                id="peakRate"
                type="number"
                value={formData.peakHourRate}
                onChange={(e) => setFormData({ ...formData, peakHourRate: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="offPeakRate">Off-Peak Hour Rate (¢/kWh)</Label>
              <Input
                id="offPeakRate"
                type="number"
                value={formData.offPeakHourRate}
                onChange={(e) => setFormData({ ...formData, offPeakHourRate: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="peakStart">Peak Hours Start</Label>
              <Input
                id="peakStart"
                type="time"
                value={formData.peakHoursStart}
                onChange={(e) => setFormData({ ...formData, peakHoursStart: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="peakEnd">Peak Hours End</Label>
              <Input
                id="peakEnd"
                type="time"
                value={formData.peakHoursEnd}
                onChange={(e) => setFormData({ ...formData, peakHoursEnd: e.target.value })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Optimization Settings */}
      <Card>
        <CardHeader>
          <CardTitle>AI Optimization</CardTitle>
          <CardDescription>
            Control how AI agents optimize your energy usage
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="autoOptimization">Automatic Optimization</Label>
              <p className="text-sm text-muted-foreground">
                Allow AI agents to automatically create schedules
              </p>
            </div>
            <Switch
              id="autoOptimization"
              checked={formData.autoOptimization === 1}
              onCheckedChange={(checked) => setFormData({ ...formData, autoOptimization: checked ? 1 : 0 })}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="comfort">Comfort Priority</Label>
              <span className="text-sm font-medium">{formData.comfortPriority}%</span>
            </div>
            <Slider
              id="comfort"
              value={[formData.comfortPriority]}
              onValueChange={([value]) => setFormData({ ...formData, comfortPriority: value })}
              min={0}
              max={100}
              step={10}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Max Savings</span>
              <span>Max Comfort</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {formData.comfortPriority < 30 && "Prioritize cost savings over convenience"}
              {formData.comfortPriority >= 30 && formData.comfortPriority < 70 && "Balance savings and comfort"}
              {formData.comfortPriority >= 70 && "Prioritize comfort over cost savings"}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={updateMutation.isPending}>
          {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          <Save className="mr-2 h-4 w-4" />
          Save Changes
        </Button>
      </div>
    </div>
  );
}
