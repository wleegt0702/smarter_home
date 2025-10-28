/**
 * AI-Powered Anomaly Detection System
 * Detects unusual energy consumption patterns and potential issues
 */

import { invokeLLM } from "./_core/llm";

interface DeviceUsagePattern {
  deviceId: number;
  deviceName: string;
  avgPowerUsage: number;
  avgDailyRuntime: number; // hours
  typicalOnTimes: string[]; // HH:MM format
  lastSeenActive: Date;
}

interface AnomalyAlert {
  id: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  type: 'unusual_consumption' | 'device_left_on' | 'phantom_load' | 'spike' | 'device_failure';
  deviceId: number;
  deviceName: string;
  title: string;
  description: string;
  recommendation: string;
  detectedAt: Date;
  estimatedCost: number; // dollars per day if not addressed
}

/**
 * Detect devices left on accidentally
 */
export function detectDevicesLeftOn(
  patterns: DeviceUsagePattern[],
  currentTime: Date
): AnomalyAlert[] {
  const alerts: AnomalyAlert[] = [];
  const currentHour = currentTime.getHours();

  for (const pattern of patterns) {
    const hoursSinceActive = (currentTime.getTime() - pattern.lastSeenActive.getTime()) / (1000 * 60 * 60);
    
    // Check if device has been on for unusually long time
    if (hoursSinceActive > pattern.avgDailyRuntime * 1.5 && hoursSinceActive > 6) {
      // Device might be left on accidentally
      const estimatedCost = (pattern.avgPowerUsage / 1000) * hoursSinceActive * 0.25; // $0.25 per kWh average

      alerts.push({
        id: `left-on-${pattern.deviceId}-${Date.now()}`,
        severity: estimatedCost > 5 ? 'high' : 'medium',
        type: 'device_left_on',
        deviceId: pattern.deviceId,
        deviceName: pattern.deviceName,
        title: `${pattern.deviceName} may be left on`,
        description: `This device has been running for ${hoursSinceActive.toFixed(1)} hours, which is ${((hoursSinceActive / pattern.avgDailyRuntime - 1) * 100).toFixed(0)}% longer than usual.`,
        recommendation: `Check if ${pattern.deviceName} needs to be turned off. This could save approximately $${estimatedCost.toFixed(2)} per day.`,
        detectedAt: currentTime,
        estimatedCost: estimatedCost,
      });
    }

    // Check if device is on during unusual hours
    const isNighttime = currentHour >= 23 || currentHour <= 5;
    if (isNighttime && pattern.typicalOnTimes.every(time => {
      const [hour] = time.split(':').map(Number);
      return hour < 23 && hour > 5;
    })) {
      alerts.push({
        id: `unusual-time-${pattern.deviceId}-${Date.now()}`,
        severity: 'low',
        type: 'unusual_consumption',
        deviceId: pattern.deviceId,
        deviceName: pattern.deviceName,
        title: `${pattern.deviceName} active at unusual time`,
        description: `This device is typically not used between 11 PM and 5 AM, but it's currently active.`,
        recommendation: `Verify if ${pattern.deviceName} needs to be running during nighttime hours.`,
        detectedAt: currentTime,
        estimatedCost: (pattern.avgPowerUsage / 1000) * 0.25,
      });
    }
  }

  return alerts;
}

/**
 * Detect phantom loads (standby power waste)
 */
export function detectPhantomLoads(
  deviceConsumption: Array<{ deviceId: number; deviceName: string; powerUsage: number; status: string }>
): AnomalyAlert[] {
  const alerts: AnomalyAlert[] = [];

  for (const device of deviceConsumption) {
    // Device is "off" but still consuming significant power
    if (device.status === 'off' && device.powerUsage > 5) {
      const dailyCost = (device.powerUsage / 1000) * 24 * 0.25;

      alerts.push({
        id: `phantom-${device.deviceId}-${Date.now()}`,
        severity: dailyCost > 1 ? 'medium' : 'low',
        type: 'phantom_load',
        deviceId: device.deviceId,
        deviceName: device.deviceName,
        title: `${device.deviceName} has phantom load`,
        description: `This device is consuming ${device.powerUsage}W while in "off" state. This standby power adds up over time.`,
        recommendation: `Consider unplugging ${device.deviceName} when not in use, or use a smart plug to completely cut power. Potential savings: $${(dailyCost * 30).toFixed(2)}/month.`,
        detectedAt: new Date(),
        estimatedCost: dailyCost,
      });
    }
  }

  return alerts;
}

/**
 * Detect unusual consumption spikes
 */
export function detectConsumptionSpikes(
  recentConsumption: Array<{ timestamp: Date; powerUsage: number }>,
  historicalAverage: number
): AnomalyAlert | null {
  if (recentConsumption.length === 0) return null;

  const currentUsage = recentConsumption[recentConsumption.length - 1].powerUsage;
  const spikeThreshold = historicalAverage * 2; // 200% of average

  if (currentUsage > spikeThreshold) {
    const excessCost = ((currentUsage - historicalAverage) / 1000) * 0.25;

    return {
      id: `spike-${Date.now()}`,
      severity: currentUsage > historicalAverage * 3 ? 'critical' : 'high',
      type: 'spike',
      deviceId: 0, // System-wide
      deviceName: 'Total Consumption',
      title: 'Unusual energy consumption spike detected',
      description: `Current power usage (${currentUsage}W) is ${((currentUsage / historicalAverage - 1) * 100).toFixed(0)}% higher than your typical consumption (${historicalAverage}W).`,
      recommendation: 'Check which devices are currently running. Multiple high-power devices may be active simultaneously.',
      detectedAt: new Date(),
      estimatedCost: excessCost * 24, // Daily cost if sustained
    };
  }

  return null;
}

/**
 * Use LLM to analyze patterns and provide intelligent insights
 */
export async function analyzePatternsWithAI(
  patterns: DeviceUsagePattern[],
  recentAlerts: AnomalyAlert[]
): Promise<string> {
  const prompt = `You are an energy efficiency expert analyzing smart home data.

**Device Usage Patterns:**
${patterns.map(p => `- ${p.deviceName}: Avg ${p.avgPowerUsage}W, runs ${p.avgDailyRuntime.toFixed(1)}h/day, typical times: ${p.typicalOnTimes.join(', ')}`).join('\n')}

**Recent Anomalies:**
${recentAlerts.length === 0 ? 'None detected' : recentAlerts.map(a => `- ${a.title}: ${a.description}`).join('\n')}

Provide a brief analysis (2-3 sentences) of the overall energy usage patterns and any concerning trends. Focus on actionable insights.`;

  try {
    const response = await invokeLLM({
      messages: [
        { role: 'system', content: 'You are a concise energy efficiency advisor. Provide brief, actionable insights.' },
        { role: 'user', content: prompt }
      ]
    });

    const content = response.choices[0].message.content;
    return typeof content === 'string' ? content : 'No analysis available.';
  } catch (error) {
    console.error('Failed to analyze patterns with AI:', error);
    return 'AI analysis temporarily unavailable. Continue monitoring for anomalies.';
  }
}

/**
 * Detect potential device failures based on consumption patterns
 */
export function detectDeviceFailures(
  deviceId: number,
  deviceName: string,
  recentConsumption: number[],
  historicalAverage: number
): AnomalyAlert | null {
  if (recentConsumption.length < 5) return null;

  // Check for sudden increase in consumption (possible malfunction)
  const avgRecent = recentConsumption.reduce((sum, val) => sum + val, 0) / recentConsumption.length;
  
  if (avgRecent > historicalAverage * 1.5) {
    return {
      id: `failure-${deviceId}-${Date.now()}`,
      severity: 'high',
      type: 'device_failure',
      deviceId,
      deviceName,
      title: `${deviceName} may be malfunctioning`,
      description: `Power consumption has increased by ${((avgRecent / historicalAverage - 1) * 100).toFixed(0)}% compared to normal levels. This could indicate a mechanical issue or inefficiency.`,
      recommendation: `Have ${deviceName} inspected by a technician. Continued operation may lead to higher costs or device failure.`,
      detectedAt: new Date(),
      estimatedCost: ((avgRecent - historicalAverage) / 1000) * 24 * 0.25,
    };
  }

  // Check for intermittent behavior (possible electrical issue)
  const variance = recentConsumption.reduce((sum, val) => sum + Math.pow(val - avgRecent, 2), 0) / recentConsumption.length;
  const stdDev = Math.sqrt(variance);
  
  if (stdDev > historicalAverage * 0.5) {
    return {
      id: `intermittent-${deviceId}-${Date.now()}`,
      severity: 'medium',
      type: 'device_failure',
      deviceId,
      deviceName,
      title: `${deviceName} showing erratic behavior`,
      description: `Power consumption is fluctuating significantly (±${((stdDev / avgRecent) * 100).toFixed(0)}%). This may indicate an electrical or mechanical issue.`,
      recommendation: `Monitor ${deviceName} closely and consider professional inspection if behavior continues.`,
      detectedAt: new Date(),
      estimatedCost: 0,
    };
  }

  return null;
}
