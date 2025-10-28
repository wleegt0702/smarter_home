import { BaseAgent } from "./BaseAgent";
import { getDeviceEnergyHistory, getUserDevices, upsertUserPreferences } from "../db";

/**
 * Learning Agent - Learns from user behavior and adapts optimization strategies
 */
export class LearningAgent extends BaseAgent {
  constructor() {
    super("learning");
  }

  /**
   * Analyze user behavior and provide insights
   */
  async execute(context: {
    userId: number;
    analysisType: "patterns" | "recommendations" | "savings";
  }) {
    const { userId, analysisType } = context;

    switch (analysisType) {
      case "patterns":
        return this.analyzeUsagePatterns(userId);
      case "recommendations":
        return this.generateRecommendations(userId);
      case "savings":
        return this.analyzeSavingsOpportunities(userId);
      default:
        throw new Error(`Unknown analysis type: ${analysisType}`);
    }
  }

  /**
   * Analyze usage patterns across all devices
   */
  private async analyzeUsagePatterns(userId: number) {
    const devices = await getUserDevices(userId);
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000); // Last 30 days

    const patterns = [];
    for (const device of devices) {
      const history = await getDeviceEnergyHistory(device.id, startDate, endDate);
      
      if (history.length > 0) {
        // Calculate basic statistics
        const totalUsage = history.reduce((sum: number, h: any) => sum + h.powerUsage, 0);
        const avgUsage = totalUsage / history.length;
        const totalCost = history.reduce((sum: number, h: any) => sum + h.cost, 0);

        patterns.push({
          deviceId: device.id,
          deviceName: device.name,
          avgUsage,
          totalCost,
          recordCount: history.length
        });
      }
    }

    // Use LLM to analyze patterns
    const systemPrompt = `You are a learning agent that analyzes energy usage patterns to provide insights.`;
    
    const userPrompt = `
Analyze the following energy usage patterns:

${patterns.map(p => `
Device: ${p.deviceName}
Average Usage: ${Math.round(p.avgUsage)}W
Total Cost (30 days): ${p.totalCost} cents
Records: ${p.recordCount}
`).join('\n')}

Provide insights about:
1. Which devices consume the most energy
2. Usage patterns and trends
3. Potential areas for optimization

Respond in JSON format:
{
  "insights": [
    {
      "category": string,
      "description": string,
      "priority": "low" | "medium" | "high"
    }
  ],
  "summary": string
}`;

    const response = await this.askLLM(systemPrompt, userPrompt, {
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "pattern_analysis",
          strict: true,
          schema: {
            type: "object",
            properties: {
              insights: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    category: { type: "string" },
                    description: { type: "string" },
                    priority: { type: "string", enum: ["low", "medium", "high"] }
                  },
                  required: ["category", "description", "priority"],
                  additionalProperties: false
                }
              },
              summary: { type: "string" }
            },
            required: ["insights", "summary"],
            additionalProperties: false
          }
        }
      }
    });

    const analysis = JSON.parse(response as string);

    await this.logDecision(
      { analysisType: "patterns", deviceCount: devices.length },
      analysis.summary,
      "success"
    );

    return {
      patterns,
      analysis
    };
  }

  /**
   * Generate personalized recommendations
   */
  private async generateRecommendations(userId: number) {
    const devices = await getUserDevices(userId);
    
    const systemPrompt = `You are an energy efficiency advisor. Provide actionable recommendations to reduce energy consumption.`;
    
    const userPrompt = `
User has the following devices:
${devices.map(d => `- ${d.name} (${d.type}): ${d.powerRating}W, Status: ${d.status}`).join('\n')}

Provide 3-5 specific recommendations to reduce energy consumption and costs.

Respond in JSON format:
{
  "recommendations": [
    {
      "title": string,
      "description": string,
      "estimatedSavings": string,
      "difficulty": "easy" | "medium" | "hard"
    }
  ]
}`;

    const response = await this.askLLM(systemPrompt, userPrompt, {
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "recommendations",
          strict: true,
          schema: {
            type: "object",
            properties: {
              recommendations: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    description: { type: "string" },
                    estimatedSavings: { type: "string" },
                    difficulty: { type: "string", enum: ["easy", "medium", "hard"] }
                  },
                  required: ["title", "description", "estimatedSavings", "difficulty"],
                  additionalProperties: false
                }
              }
            },
            required: ["recommendations"],
            additionalProperties: false
          }
        }
      }
    });

    const result = JSON.parse(response as string);

    await this.logDecision(
      { analysisType: "recommendations", recommendationCount: result.recommendations.length },
      `Generated ${result.recommendations.length} recommendations`,
      "success"
    );

    return result;
  }

  /**
   * Analyze potential savings opportunities
   */
  private async analyzeSavingsOpportunities(userId: number) {
    const devices = await getUserDevices(userId);
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000);

    const deviceCosts = [];
    for (const device of devices) {
      const history = await getDeviceEnergyHistory(device.id, startDate, endDate);
      const totalCost = history.reduce((sum: number, h: any) => sum + h.cost, 0);
      deviceCosts.push({
        deviceId: device.id,
        deviceName: device.name,
        type: device.type,
        monthlyCost: totalCost
      });
    }

    // Sort by cost (highest first)
    deviceCosts.sort((a, b) => b.monthlyCost - a.monthlyCost);

    const systemPrompt = `You are an energy savings analyst. Identify opportunities to reduce costs.`;
    
    const userPrompt = `
Analyze monthly costs for these devices:

${deviceCosts.map(d => `${d.deviceName} (${d.type}): ${d.monthlyCost} cents/month`).join('\n')}

Identify the top 3 savings opportunities with specific actions.

Respond in JSON format:
{
  "opportunities": [
    {
      "deviceName": string,
      "currentCost": number,
      "potentialSavings": number,
      "action": string
    }
  ],
  "totalPotentialSavings": number
}`;

    const response = await this.askLLM(systemPrompt, userPrompt, {
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "savings_analysis",
          strict: true,
          schema: {
            type: "object",
            properties: {
              opportunities: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    deviceName: { type: "string" },
                    currentCost: { type: "number" },
                    potentialSavings: { type: "number" },
                    action: { type: "string" }
                  },
                  required: ["deviceName", "currentCost", "potentialSavings", "action"],
                  additionalProperties: false
                }
              },
              totalPotentialSavings: { type: "number" }
            },
            required: ["opportunities", "totalPotentialSavings"],
            additionalProperties: false
          }
        }
      }
    });

    const result = JSON.parse(response as string);

    await this.logDecision(
      { analysisType: "savings", opportunityCount: result.opportunities.length },
      `Found ${result.opportunities.length} savings opportunities totaling ${result.totalPotentialSavings} cents/month`,
      "success"
    );

    return result;
  }
}
