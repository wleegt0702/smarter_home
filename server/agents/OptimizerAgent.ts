import { BaseAgent } from "./BaseAgent";
import { getUserDevices, getUserPreferences, createSchedule, getDeviceEnergyHistory } from "../db";
import { Device } from "../../drizzle/schema";

/**
 * Optimizer Agent - Generates optimal on/off schedules using LLM reasoning
 */
export class OptimizerAgent extends BaseAgent {
  constructor() {
    super("optimizer");
  }

  /**
   * Generate optimized schedules for a user's devices
   */
  async execute(context: {
    userId: number;
    deviceIds?: number[]; // Optional: optimize specific devices only
  }) {
    const { userId, deviceIds } = context;

    // Get user devices
    let devices = await getUserDevices(userId);
    if (deviceIds && deviceIds.length > 0) {
      devices = devices.filter(d => deviceIds.includes(d.id));
    }

    if (devices.length === 0) {
      return { schedules: [], reasoning: "No devices to optimize" };
    }

    // Get user preferences
    const prefs = await getUserPreferences(userId);
    if (!prefs) {
      throw new Error("User preferences not found");
    }

    // Get historical usage data for context
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000); // Last 7 days
    
    const historicalData = await Promise.all(
      devices.map(async (device) => ({
        device,
        history: await getDeviceEnergyHistory(device.id, startDate, endDate)
      }))
    );

    // Use LLM to generate optimal schedules
    const optimization = await this.generateOptimizedSchedules(devices, prefs, historicalData);

    // Create schedules in database
    const createdSchedules = [];
    for (const schedule of optimization.schedules) {
      await createSchedule({
        deviceId: schedule.deviceId,
        action: schedule.action,
        scheduledTime: schedule.time,
        daysOfWeek: JSON.stringify(schedule.daysOfWeek),
        enabled: 1,
        createdBy: "ai_agent",
        optimizationScore: schedule.score
      });
      createdSchedules.push(schedule);
    }

    // Log the optimization decision
    await this.logDecision(
      { schedulesCreated: createdSchedules.length, deviceCount: devices.length },
      optimization.reasoning,
      "success"
    );

    return {
      schedules: createdSchedules,
      reasoning: optimization.reasoning,
      estimatedSavings: optimization.estimatedSavings
    };
  }

  /**
   * Use LLM to generate optimal schedules
   */
  private async generateOptimizedSchedules(
    devices: Device[],
    prefs: any,
    historicalData: any[]
  ) {
    const systemPrompt = `You are an energy optimization agent. Your goal is to minimize electricity costs while maintaining user comfort.

Key principles:
1. Shift high-power devices to off-peak hours when possible
2. Respect user comfort preferences (comfortPriority: 0-100, higher = prioritize comfort)
3. Consider device type and typical usage patterns
4. Avoid turning off critical devices (e.g., refrigerators)
5. Balance cost savings with convenience`;

    const userPrompt = `
Generate optimal on/off schedules for the following devices:

DEVICES:
${devices.map(d => `- ${d.name} (${d.type}): ${d.powerRating}W, Current status: ${d.status}`).join('\n')}

USER PREFERENCES:
- Peak hours: ${prefs.peakHoursStart} - ${prefs.peakHoursEnd}
- Peak rate: ${prefs.peakHourRate} cents/kWh
- Off-peak rate: ${prefs.offPeakHourRate} cents/kWh
- Comfort priority: ${prefs.comfortPriority}/100
- Auto optimization: ${prefs.autoOptimization ? 'enabled' : 'disabled'}

HISTORICAL USAGE (last 7 days):
${historicalData.map(({ device, history }) => 
  `${device.name}: ${history.length} records, avg ${history.length > 0 ? Math.round(history.reduce((sum: number, h: any) => sum + h.powerUsage, 0) / history.length) : 0}W`
).join('\n')}

TASK:
Create schedules that optimize energy costs. For each device, suggest:
- When to turn ON (if needed)
- When to turn OFF (if needed)
- Which days of the week
- Optimization score (0-100)

CONSTRAINTS:
- Don't schedule devices that should run 24/7 (like refrigerators)
- Respect typical usage patterns (e.g., lights at night, aircon during hot hours)
- If comfort priority is high (>70), prioritize convenience over savings

Respond in JSON format:
{
  "schedules": [
    {
      "deviceId": number,
      "deviceName": string,
      "action": "on" | "off",
      "time": "HH:MM",
      "daysOfWeek": [0-6], // 0=Sunday, 6=Saturday
      "score": number (0-100)
    }
  ],
  "reasoning": "Detailed explanation of optimization strategy",
  "estimatedSavings": "Estimated monthly savings in cents"
}`;

    const response = await this.askLLM(systemPrompt, userPrompt, {
      temperature: 0.5,
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "optimization_result",
          strict: true,
          schema: {
            type: "object",
            properties: {
              schedules: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    deviceId: { type: "number" },
                    deviceName: { type: "string" },
                    action: { type: "string", enum: ["on", "off"] },
                    time: { type: "string" },
                    daysOfWeek: { type: "array", items: { type: "number" } },
                    score: { type: "number" }
                  },
                  required: ["deviceId", "deviceName", "action", "time", "daysOfWeek", "score"],
                  additionalProperties: false
                }
              },
              reasoning: { type: "string" },
              estimatedSavings: { type: "string" }
            },
            required: ["schedules", "reasoning", "estimatedSavings"],
            additionalProperties: false
          }
        }
      }
    });

    return JSON.parse(response as string);
  }
}
