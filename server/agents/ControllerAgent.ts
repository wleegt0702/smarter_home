import { BaseAgent } from "./BaseAgent";
import { getDeviceById, updateDeviceStatus, recordEnergyConsumption } from "../db";

/**
 * Controller Agent - Executes device control commands
 */
export class ControllerAgent extends BaseAgent {
  constructor() {
    super("controller");
  }

  /**
   * Control a device (turn on/off)
   */
  async execute(context: {
    deviceId: number;
    action: "on" | "off";
    agentControlled?: boolean;
  }) {
    const { deviceId, action, agentControlled = true } = context;

    // Get device
    const device = await getDeviceById(deviceId);
    if (!device) {
      throw new Error(`Device ${deviceId} not found`);
    }

    // Execute control command
    const result = await this.controlDevice(device, action);

    // Update device status in database
    await updateDeviceStatus(deviceId, action);

    // Record energy consumption change
    const powerUsage = action === "on" ? device.powerRating : 0;
    await recordEnergyConsumption({
      deviceId,
      timestamp: new Date(),
      powerUsage,
      cost: 0, // Cost will be calculated by monitor agent
      agentControlled: agentControlled ? 1 : 0
    });

    // Log decision
    await this.logDecision(
      { deviceId, action, method: result.method },
      `Turned ${action} device: ${device.name}`,
      result.success ? "success" : "failed",
      deviceId
    );

    return {
      success: result.success,
      deviceId,
      action,
      method: result.method,
      message: result.message
    };
  }

  /**
   * Execute actual device control
   * This handles different device integration methods
   */
  private async controlDevice(device: any, action: "on" | "off"): Promise<{
    success: boolean;
    method: string;
    message: string;
  }> {
    // Check if device is simulated
    if (device.isSimulated === 1) {
      return this.controlSimulatedDevice(device, action);
    }

    // Check for MQTT integration
    if (device.mqttTopic) {
      return this.controlMqttDevice(device, action);
    }

    // Default: simulated control
    return this.controlSimulatedDevice(device, action);
  }

  /**
   * Control simulated device (for testing)
   */
  private async controlSimulatedDevice(device: any, action: "on" | "off"): Promise<{
    success: boolean;
    method: string;
    message: string;
  }> {
    // Simulate device control with random success rate
    const success = Math.random() > 0.05; // 95% success rate

    return {
      success,
      method: "simulation",
      message: success 
        ? `Simulated ${action} for ${device.name}`
        : `Failed to simulate ${action} for ${device.name}`
    };
  }

  /**
   * Control device via MQTT
   */
  private async controlMqttDevice(device: any, action: "on" | "off"): Promise<{
    success: boolean;
    method: string;
    message: string;
  }> {
    // TODO: Implement actual MQTT integration
    // For now, return simulated response
    
    console.log(`[MQTT] Publishing to ${device.mqttTopic}: ${action}`);
    
    return {
      success: true,
      method: "mqtt",
      message: `Sent ${action} command to ${device.mqttTopic}`
    };
  }

  /**
   * Batch control multiple devices
   */
  async executeBatch(commands: Array<{ deviceId: number; action: "on" | "off" }>) {
    const results = [];
    
    for (const cmd of commands) {
      try {
        const result = await this.execute(cmd);
        results.push(result);
      } catch (error: any) {
        results.push({
          success: false,
          deviceId: cmd.deviceId,
          action: cmd.action,
          error: error.message
        });
      }
    }

    return results;
  }
}
