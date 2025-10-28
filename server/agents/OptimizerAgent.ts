import { BaseAgent } from "./BaseAgent";
import { getUserDevices, getUserPreferences, createSchedule, getDeviceEnergyHistory } from "../db";
import { Device } from "../../drizzle/schema";

/**
 * Optimizer Agent - Generates optimal on/off schedules using LLM reasoning with 30-day usage analysis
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

    // Get historical usage data for context (last 7 days)
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000);
    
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
   * Use LLM to generate optimal schedules with detailed usage analysis
   */
  private async generateOptimizedSchedules(
    devices: Device[],
    prefs: any,
    historicalData: any[]
  ) {
    // Calculate detailed usage statistics for smarter optimization
    const usageAnalysis = historicalData.map(({ device, history }) => {
      if (history.length === 0) {
        return {
          deviceId: device.id,
          deviceName: device.name,
          noData: true
        };
      }
      
      const totalCost = history.reduce((sum: number, h: any) => sum + h.cost, 0);
      const avgPower = Math.round(history.reduce((sum: number, h: any) => sum + h.powerUsage, 0) / history.length);
      
      // Analyze peak hour usage
      const peakHourRecords = history.filter((h: any) => {
        const hour = new Date(h.timestamp).getHours();
        const peakStart = parseInt(prefs.peakHoursStart.split(':')[0]);
        const peakEnd = parseInt(prefs.peakHoursEnd.split(':')[0]);
        return hour >= peakStart && hour < peakEnd;
      });
      
      const peakHourCost = peakHourRecords.reduce((sum: number, h: any) => sum + h.cost, 0);
      const peakHourPercentage = Math.round((peakHourRecords.length / history.length) * 100);
      
      // Calculate potential savings if shifted to off-peak
      const potentialSavings = Math.round(peakHourCost * 0.5); // 50% savings by shifting
      
      return {
        deviceId: device.id,
        deviceName: device.name,
        deviceType: device.type,
        powerRating: device.powerRating,
        totalRecords: history.length,
        totalCost7Days: totalCost,
        avgPowerUsage: avgPower,
        peakHourUsagePercent: peakHourPercentage,
        peakHourCost,
        potentialWeeklySavings: potentialSavings,
        isHighCost: totalCost > 350, // More than $3.50/week
        isHighPeakUsage: peakHourPercentage > 30
      };
    });
    
    const systemPrompt = `You are an advanced energy optimization AI agent with expertise in household energy management and cost reduction.

Your mission: Analyze 7 days of ACTUAL usage data and create intelligent schedules that maximize savings while respecting user lifestyle.

Key principles:
1. Data-Driven Decisions: Base all recommendations on actual usage patterns
2. Target High-Impact Devices: Focus on devices with high costs AND high peak-hour usage
3. Smart Shifting: Move flexible loads to off-peak hours
4. Respect Patterns: Do not schedule devices at times they are never used historically
5. Comfort Balance: Higher comfort priority means fewer aggressive changes
6. Preserve Essentials: Never schedule critical 24/7 devices like fridges or routers`;

    const comfortNote = prefs.comfortPriority > 70 
      ? '(HIGH - prioritize convenience)' 
      : prefs.comfortPriority > 40 
        ? '(MEDIUM - balance savings and comfort)' 
        : '(LOW - maximize savings)';

    const userPrompt = `
DETAILED 7-DAY USAGE ANALYSIS:
${JSON.stringify(usageAnalysis, null, 2)}

USER PREFERENCES:
- Peak hours: ${prefs.peakHoursStart} - ${prefs.peakHoursEnd}
- Peak rate: ${prefs.peakHourRate} cents per kWh
- Off-peak rate: ${prefs.offPeakHourRate} cents per kWh
- Comfort priority: ${prefs.comfortPriority} out of 100 ${comfortNote}
- Auto optimization: ${prefs.autoOptimization ? 'ENABLED' : 'DISABLED'}

YOUR TASK:
Analyze the usage data above and create smart schedules that:

1. Identify Top Savings Opportunities: Look for devices with high 7-day costs, high peak hour usage percentage, and high potential savings

2. Create Targeted Schedules: For high-impact devices, create schedules that shift usage from peak to off-peak hours while maintaining device functionality

3. Skip Low-Impact Devices: Do not create schedules for devices with low costs, low peak usage, 24/7 devices, or devices with no historical data

4. Smart Examples:
   - Water Heater: If high peak usage, schedule ON at 5:30am off-peak instead of 7am peak
   - Air Conditioner: If high evening peak usage, suggest pre-cooling at 5pm off-peak then OFF during peak
   - Washing Machine: Schedule for off-peak hours like 10am or 11pm

5. Respect Comfort: If comfortPriority is greater than 70, only suggest minor timing shifts, not major lifestyle changes

TASK:
Create schedules that optimize energy costs. For each device, suggest when to turn ON or OFF, which days of the week, and an optimization score from 0 to 100.

CONSTRAINTS:
- Do not schedule devices that should run 24/7 like refrigerators
- Respect typical usage patterns such as lights at night or aircon during hot hours
- If comfort priority is high, prioritize convenience over savings

Respond in JSON format with schedules array, reasoning string, and estimatedSavings string.`;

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
