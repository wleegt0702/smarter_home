import { BaseAgent } from "./BaseAgent";
import { getDeviceById, recordEnergyConsumption, getUserPreferences } from "../db";
import { Device } from "../../drizzle/schema";

/**
 * Monitor Agent - Tracks device energy consumption and detects anomalies
 */
export class MonitorAgent extends BaseAgent {
  constructor() {
    super("monitor");
  }

  /**
   * Monitor a device and record its energy consumption
   */
  async execute(context: {
    deviceId: number;
    currentPowerUsage: number; // watts
    timestamp?: Date;
  }) {
    const { deviceId, currentPowerUsage, timestamp = new Date() } = context;

    // Get device info
    const device = await getDeviceById(deviceId);
    if (!device) {
      throw new Error(`Device ${deviceId} not found`);
    }

    // Calculate cost based on time of day
    const cost = await this.calculateCost(device.userId, currentPowerUsage, timestamp);

    // Record consumption
    await recordEnergyConsumption({
      deviceId,
      timestamp,
      powerUsage: currentPowerUsage,
      cost,
      agentControlled: 0 // Manual monitoring
    });

    // Check for anomalies
    const anomaly = await this.detectAnomaly(device, currentPowerUsage);

    if (anomaly) {
      await this.logDecision(
        { deviceId, powerUsage: currentPowerUsage, anomalyDetected: true },
        anomaly.reasoning,
        "anomaly_detected",
        deviceId
      );
    }

    return {
      deviceId,
      powerUsage: currentPowerUsage,
      cost,
      anomaly: anomaly || null
    };
  }

  /**
   * Calculate energy cost based on peak/off-peak hours
   */
  private async calculateCost(userId: number, powerWatts: number, timestamp: Date): Promise<number> {
    const prefs = await getUserPreferences(userId);
    if (!prefs) {
      // Default rates if no preferences set
      return this.calculateCostWithRate(powerWatts, 20); // 20 cents per kWh default
    }

    const hour = timestamp.getHours();
    const minute = timestamp.getMinutes();
    const currentTime = hour * 60 + minute;

    // Parse peak hours
    const [peakStartHour, peakStartMin] = prefs.peakHoursStart.split(':').map(Number);
    const [peakEndHour, peakEndMin] = prefs.peakHoursEnd.split(':').map(Number);
    const peakStart = peakStartHour * 60 + peakStartMin;
    const peakEnd = peakEndHour * 60 + peakEndMin;

    const isPeakHour = currentTime >= peakStart && currentTime <= peakEnd;
    const rate = isPeakHour ? prefs.peakHourRate : prefs.offPeakHourRate;

    return this.calculateCostWithRate(powerWatts, rate);
  }

  /**
   * Calculate cost in cents for 1 hour of usage
   */
  private calculateCostWithRate(powerWatts: number, ratePerKwh: number): number {
    // Convert watts to kilowatts, multiply by rate
    // This gives cost per hour in cents
    const kw = powerWatts / 1000;
    return Math.round(kw * ratePerKwh);
  }

  /**
   * Detect anomalies in power usage using LLM
   */
  private async detectAnomaly(device: Device, currentPowerUsage: number): Promise<{ reasoning: string } | null> {
    // Simple rule-based check first
    const expectedPower = device.powerRating;
    const deviation = Math.abs(currentPowerUsage - expectedPower) / expectedPower;

    // If usage is more than 50% different from rated power, investigate
    if (deviation > 0.5) {
      const systemPrompt = `You are an energy monitoring agent. Analyze device power consumption anomalies.`;
      
      const userPrompt = `
Device: ${device.name} (${device.type})
Rated Power: ${expectedPower}W
Current Usage: ${currentPowerUsage}W
Deviation: ${(deviation * 100).toFixed(1)}%

Is this an anomaly? If yes, explain the potential issue and recommendation.
Respond in JSON format:
{
  "isAnomaly": boolean,
  "reasoning": "explanation",
  "severity": "low" | "medium" | "high"
}`;

      const response = await this.askLLM(systemPrompt, userPrompt, {
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "anomaly_detection",
            strict: true,
            schema: {
              type: "object",
              properties: {
                isAnomaly: { type: "boolean" },
                reasoning: { type: "string" },
                severity: { type: "string", enum: ["low", "medium", "high"] }
              },
              required: ["isAnomaly", "reasoning", "severity"],
              additionalProperties: false
            }
          }
        }
      });

      const result = JSON.parse(response as string);
      if (result.isAnomaly) {
        return { reasoning: result.reasoning };
      }
    }

    return null;
  }
}
