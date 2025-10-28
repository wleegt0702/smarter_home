import { invokeLLM } from "../_core/llm";
import { logAgentDecision } from "../db";

/**
 * Base class for all AI agents in the system
 * Provides common functionality for LLM integration and decision logging
 */
export abstract class BaseAgent {
  protected agentType: string;

  constructor(agentType: string) {
    this.agentType = agentType;
  }

  /**
   * Execute the agent's main logic
   */
  abstract execute(context: any): Promise<any>;

  /**
   * Use LLM to make a decision based on provided context
   */
  protected async askLLM(systemPrompt: string, userPrompt: string, options?: {
    temperature?: number;
    response_format?: any;
  }) {
    const response = await invokeLLM({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: options?.temperature ?? 0.7,
      ...(options?.response_format && { response_format: options.response_format })
    });

    return response.choices[0].message.content;
  }

  /**
   * Log agent decision to database
   */
  protected async logDecision(decision: any, reasoning: string, outcome: string, deviceId?: number) {
    await logAgentDecision({
      agentType: this.agentType,
      decision: JSON.stringify(decision),
      reasoning,
      outcome,
      deviceId
    });
  }
}
