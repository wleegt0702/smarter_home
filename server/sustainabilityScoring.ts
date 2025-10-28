/**
 * Sustainability Scoring System
 * Calculates home energy efficiency rating (A+ to F) based on multiple factors
 */

interface SustainabilityMetrics {
  totalEnergyKwh: number;
  totalCost: number;
  carbonEmissionKg: number;
  peakUsagePercent: number;
  deviceCount: number;
  activeDeviceCount: number;
}

interface SustainabilityScore {
  grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  score: number; // 0-100
  category: 'Excellent' | 'Very Good' | 'Good' | 'Average' | 'Below Average' | 'Poor' | 'Very Poor';
  color: string;
  strengths: string[];
  improvements: string[];
  benchmarkComparison: {
    vsAverage: number; // percentage difference
    vsEfficient: number; // percentage difference vs top 10%
  };
}

/**
 * Calculate sustainability score based on energy metrics
 */
export function calculateSustainabilityScore(metrics: SustainabilityMetrics): SustainabilityScore {
  const scores: number[] = [];
  const strengths: string[] = [];
  const improvements: string[] = [];

  // 1. Energy Efficiency Score (30 points)
  // Average Singapore household: ~400 kWh/month
  const avgMonthlyKwh = 400;
  const energyEfficiency = Math.max(0, 100 - (metrics.totalEnergyKwh / avgMonthlyKwh) * 100);
  scores.push(energyEfficiency * 0.3);

  if (metrics.totalEnergyKwh < avgMonthlyKwh * 0.7) {
    strengths.push(`Excellent energy efficiency - ${((1 - metrics.totalEnergyKwh / avgMonthlyKwh) * 100).toFixed(0)}% below average consumption`);
  } else if (metrics.totalEnergyKwh > avgMonthlyKwh * 1.3) {
    improvements.push(`Reduce overall energy consumption - currently ${((metrics.totalEnergyKwh / avgMonthlyKwh - 1) * 100).toFixed(0)}% above average`);
  }

  // 2. Peak Hour Optimization Score (25 points)
  // Ideal: <30% peak usage
  const peakScore = metrics.peakUsagePercent < 30 
    ? 100 
    : Math.max(0, 100 - (metrics.peakUsagePercent - 30) * 2);
  scores.push(peakScore * 0.25);

  if (metrics.peakUsagePercent < 25) {
    strengths.push(`Excellent peak hour management - only ${metrics.peakUsagePercent.toFixed(0)}% usage during peak hours`);
  } else if (metrics.peakUsagePercent > 50) {
    improvements.push(`Shift more usage to off-peak hours - currently ${metrics.peakUsagePercent.toFixed(0)}% during peak times`);
  }

  // 3. Carbon Footprint Score (25 points)
  // Singapore average: ~0.4 kg CO2 per kWh
  const carbonIntensity = metrics.carbonEmissionKg / metrics.totalEnergyKwh;
  const avgCarbonIntensity = 0.4;
  const carbonScore = Math.max(0, 100 - ((carbonIntensity / avgCarbonIntensity - 1) * 100));
  scores.push(carbonScore * 0.25);

  if (carbonIntensity < avgCarbonIntensity * 0.8) {
    strengths.push(`Low carbon footprint - ${((1 - carbonIntensity / avgCarbonIntensity) * 100).toFixed(0)}% below average emissions`);
  } else if (carbonIntensity > avgCarbonIntensity * 1.2) {
    improvements.push(`Reduce carbon emissions through renewable energy or efficiency improvements`);
  }

  // 4. Device Optimization Score (20 points)
  // Ideal: <50% devices active at once
  const deviceUtilization = metrics.activeDeviceCount / metrics.deviceCount;
  const deviceScore = deviceUtilization < 0.5 
    ? 100 
    : Math.max(0, 100 - (deviceUtilization - 0.5) * 200);
  scores.push(deviceScore * 0.2);

  if (deviceUtilization < 0.3) {
    strengths.push(`Efficient device usage - only ${(deviceUtilization * 100).toFixed(0)}% of devices active simultaneously`);
  } else if (deviceUtilization > 0.7) {
    improvements.push(`Too many devices running simultaneously - consider staggering usage`);
  }

  // Calculate total score
  const totalScore = scores.reduce((sum, s) => sum + s, 0);

  // Determine grade
  let grade: SustainabilityScore['grade'];
  let category: SustainabilityScore['category'];
  let color: string;

  if (totalScore >= 90) {
    grade = 'A+';
    category = 'Excellent';
    color = '#10b981'; // green-500
  } else if (totalScore >= 80) {
    grade = 'A';
    category = 'Very Good';
    color = '#22c55e'; // green-400
  } else if (totalScore >= 70) {
    grade = 'B';
    category = 'Good';
    color = '#84cc16'; // lime-500
  } else if (totalScore >= 60) {
    grade = 'C';
    category = 'Average';
    color = '#eab308'; // yellow-500
  } else if (totalScore >= 50) {
    grade = 'D';
    category = 'Below Average';
    color = '#f97316'; // orange-500
  } else if (totalScore >= 40) {
    grade = 'E';
    category = 'Poor';
    color = '#ef4444'; // red-500
  } else {
    grade = 'F';
    category = 'Very Poor';
    color = '#dc2626'; // red-600
  }

  // Add general improvements if score is low
  if (totalScore < 70 && improvements.length < 3) {
    if (improvements.length === 0) {
      improvements.push('Enable AI optimization to automatically improve efficiency');
      improvements.push('Review device schedules and reduce unnecessary usage');
      improvements.push('Consider upgrading to energy-efficient appliances');
    } else if (improvements.length === 1) {
      improvements.push('Enable AI optimization for automated energy savings');
      improvements.push('Review and optimize device schedules');
    } else {
      improvements.push('Enable AI optimization to maximize savings');
    }
  }

  // Add general strengths if score is high
  if (totalScore >= 70 && strengths.length < 2) {
    if (strengths.length === 0) {
      strengths.push('Overall good energy management practices');
      strengths.push('Consistent monitoring and optimization');
    } else {
      strengths.push('Effective use of smart energy management');
    }
  }

  // Benchmark comparison
  const vsAverage = ((avgMonthlyKwh - metrics.totalEnergyKwh) / avgMonthlyKwh) * 100;
  const efficientThreshold = avgMonthlyKwh * 0.7; // Top 10% use 30% less
  const vsEfficient = ((efficientThreshold - metrics.totalEnergyKwh) / efficientThreshold) * 100;

  return {
    grade,
    score: Math.round(totalScore),
    category,
    color,
    strengths: strengths.slice(0, 3), // Max 3 strengths
    improvements: improvements.slice(0, 3), // Max 3 improvements
    benchmarkComparison: {
      vsAverage: Math.round(vsAverage),
      vsEfficient: Math.round(vsEfficient),
    },
  };
}

/**
 * Generate detailed sustainability report
 */
export function generateSustainabilityReport(
  score: SustainabilityScore,
  metrics: SustainabilityMetrics
): string {
  const report = `
# Sustainability Report

## Overall Rating: ${score.grade} (${score.category})
**Score: ${score.score}/100**

### Energy Performance
- Total Consumption: ${Number(metrics.totalEnergyKwh).toFixed(1)} kWh
- Monthly Cost: $${Number(metrics.totalCost).toFixed(2)}
- Carbon Emissions: ${Number(metrics.carbonEmissionKg).toFixed(1)} kg CO₂
- Peak Usage: ${Number(metrics.peakUsagePercent).toFixed(0)}%

### Benchmark Comparison
- vs Average Household: ${score.benchmarkComparison.vsAverage > 0 ? '+' : ''}${score.benchmarkComparison.vsAverage}%
- vs Efficient Homes (Top 10%): ${score.benchmarkComparison.vsEfficient > 0 ? '+' : ''}${score.benchmarkComparison.vsEfficient}%

### Strengths
${score.strengths.map(s => `- ${s}`).join('\n')}

### Areas for Improvement
${score.improvements.map(i => `- ${i}`).join('\n')}

### Recommendations
1. Continue monitoring energy consumption patterns
2. Enable AI optimization for automated efficiency improvements
3. Review device schedules monthly to identify optimization opportunities
4. Consider renewable energy sources for further carbon reduction

---
*Report generated on ${new Date().toLocaleDateString()}*
`;

  return report.trim();
}
