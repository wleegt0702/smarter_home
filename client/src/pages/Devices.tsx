import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Power, PowerOff, Trash2, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Devices() {
  const [open, setOpen] = useState(false);
  const [newDevice, setNewDevice] = useState({
    name: "",
    type: "other" as "aircon" | "light" | "kettle" | "vacuum" | "blinds" | "other",
    powerRating: 0,
    location: ""
  });

  const utils = trpc.useUtils();
  const { data: devices, isLoading } = trpc.devices.list.useQuery();

  const createMutation = trpc.devices.create.useMutation({
    onSuccess: () => {
      toast.success("Device created successfully!");
      utils.devices.list.invalidate();
      setOpen(false);
      setNewDevice({ name: "", type: "other", powerRating: 0, location: "" });
    },
    onError: (error) => {
      toast.error(`Failed to create device: ${error.message}`);
    }
  });

  const deleteMutation = trpc.devices.delete.useMutation({
    onSuccess: () => {
      toast.success("Device deleted successfully!");
      utils.devices.list.invalidate();
    },
    onError: (error) => {
      toast.error(`Failed to delete device: ${error.message}`);
    }
  });

  const controlMutation = trpc.devices.control.useMutation({
    onSuccess: (data) => {
      toast.success(`Device turned ${data.action}`);
      utils.devices.list.invalidate();
    },
    onError: (error) => {
      toast.error(`Failed to control device: ${error.message}`);
    }
  });

  const handleCreate = () => {
    if (!newDevice.name || newDevice.powerRating <= 0) {
      toast.error("Please fill in all required fields");
      return;
    }
    createMutation.mutate(newDevice);
  };

  const handleControl = (deviceId: number, action: "on" | "off") => {
    controlMutation.mutate({ deviceId, action });
  };

  const handleDelete = (deviceId: number) => {
    if (confirm("Are you sure you want to delete this device?")) {
      deleteMutation.mutate({ deviceId });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Devices</h1>
          <p className="text-muted-foreground mt-2">
            Manage and control your smart home devices
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Device
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Device</DialogTitle>
              <DialogDescription>
                Add a new device to your smart energy system
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Device Name</Label>
                <Input
                  id="name"
                  placeholder="Living Room Aircon"
                  value={newDevice.name}
                  onChange={(e) => setNewDevice({ ...newDevice, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Device Type</Label>
                <Select
                  value={newDevice.type}
                  onValueChange={(value: any) => setNewDevice({ ...newDevice, type: value })}
                >
                  <SelectTrigger id="type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="aircon">Air Conditioner</SelectItem>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="kettle">Kettle</SelectItem>
                    <SelectItem value="vacuum">Vacuum</SelectItem>
                    <SelectItem value="blinds">Blinds</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="power">Power Rating (Watts)</Label>
                <Input
                  id="power"
                  type="number"
                  placeholder="1500"
                  value={newDevice.powerRating || ""}
                  onChange={(e) => setNewDevice({ ...newDevice, powerRating: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location (Optional)</Label>
                <Input
                  id="location"
                  placeholder="Living Room"
                  value={newDevice.location}
                  onChange={(e) => setNewDevice({ ...newDevice, location: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreate} disabled={createMutation.isPending}>
                {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Device
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Devices Grid */}
      {!devices || devices.length === 0 ? (
        <Card className="border-dashed">
          <CardHeader>
            <CardTitle>No Devices</CardTitle>
            <CardDescription>
              Add your first device to get started with energy monitoring
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {devices.map((device) => (
            <Card key={device.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{device.name}</CardTitle>
                    <CardDescription className="capitalize">
                      {device.type} • {device.powerRating}W
                    </CardDescription>
                  </div>
                  <div className={`h-3 w-3 rounded-full ${
                    device.status === "on" ? "bg-green-500" : "bg-gray-300"
                  }`} />
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {device.location && (
                  <p className="text-sm text-muted-foreground">
                    📍 {device.location}
                  </p>
                )}
                <div className="flex gap-2">
                  {device.status === "on" ? (
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleControl(device.id, "off")}
                      disabled={controlMutation.isPending}
                    >
                      <PowerOff className="mr-2 h-4 w-4" />
                      Turn Off
                    </Button>
                  ) : (
                    <Button
                      variant="default"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleControl(device.id, "on")}
                      disabled={controlMutation.isPending}
                    >
                      <Power className="mr-2 h-4 w-4" />
                      Turn On
                    </Button>
                  )}
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(device.id)}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
