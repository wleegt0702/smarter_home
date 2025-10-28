import { MonitorAgent } from "./MonitorAgent";
import { OptimizerAgent } from "./OptimizerAgent";
import { ControllerAgent } from "./ControllerAgent";
import { LearningAgent } from "./LearningAgent";

/**
 * Agent Orchestrator - Coordinates all AI agents in the system
 * Provides a unified interface for agent operations
 */
export class AgentOrchestrator {
  private monitorAgent: MonitorAgent;
  private optimizerAgent: OptimizerAgent;
  private controllerAgent: ControllerAgent;
  private learningAgent: LearningAgent;

  constructor() {
    this.monitorAgent = new MonitorAgent();
    this.optimizerAgent = new OptimizerAgent();
    this.controllerAgent = new ControllerAgent();
    this.learningAgent = new LearningAgent();
  }

  /**
   * Monitor a device's energy consumption
   */
  async monitorDevice(deviceId: number, currentPowerUsage: number) {
    return this.monitorAgent.execute({ deviceId, currentPowerUsage });
  }

  /**
   * Generate optimized schedules for user's devices
   */
  async optimizeSchedules(userId: number, deviceIds?: number[]) {
    return this.optimizerAgent.execute({ userId, deviceIds });
  }

  /**
   * Control a device (turn on/off)
   */
  async controlDevice(deviceId: number, action: "on" | "off", agentControlled = true) {
    return this.controllerAgent.execute({ deviceId, action, agentControlled });
  }

  /**
   * Control multiple devices at once
   */
  async controlDevicesBatch(commands: Array<{ deviceId: number; action: "on" | "off" }>) {
    return this.controllerAgent.executeBatch(commands);
  }

  /**
   * Analyze usage patterns
   */
  async analyzePatterns(userId: number) {
    return this.learningAgent.execute({ userId, analysisType: "patterns" });
  }

  /**
   * Get personalized recommendations
   */
  async getRecommendations(userId: number) {
    return this.learningAgent.execute({ userId, analysisType: "recommendations" });
  }

  /**
   * Analyze savings opportunities
   */
  async analyzeSavings(userId: number) {
    return this.learningAgent.execute({ userId, analysisType: "savings" });
  }

  /**
   * Full optimization workflow:
   * 1. Analyze current usage patterns
   * 2. Generate optimized schedules
   * 3. Return insights and schedules
   */
  async runFullOptimization(userId: number) {
    // Step 1: Analyze patterns
    const patterns = await this.analyzePatterns(userId);

    // Step 2: Generate optimized schedules
    const optimization = await this.optimizeSchedules(userId);

    // Step 3: Get savings opportunities
    const savings = await this.analyzeSavings(userId);

    return {
      patterns,
      optimization,
      savings,
      summary: {
        devicesAnalyzed: patterns.patterns.length,
        schedulesCreated: optimization.schedules.length,
        estimatedSavings: optimization.estimatedSavings
      }
    };
  }
}

// Export singleton instance
export const agentOrchestrator = new AgentOrchestrator();
