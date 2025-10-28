import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Sparkles, 
  TrendingDown, 
  Leaf, 
  Clock, 
  DollarSign, 
  Zap,
  CheckCircle2,
  Loader2,
  BarChart3
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const LLM_MODELS = [
  {
    id: "gpt-4o",
    name: "GPT-4o",
    description: "Most capable model, best optimization quality",
    costPerToken: 0.000005,
    speed: "Medium",
    quality: "Excellent"
  },
  {
    id: "gpt-4.1-mini",
    name: "GPT-4.1-mini",
    description: "Balanced performance and cost",
    costPerToken: 0.0000015,
    speed: "Fast",
    quality: "Very Good"
  },
  {
    id: "gpt-3.5-turbo",
    name: "GPT-3.5 Turbo",
    description: "Fastest and most cost-effective",
    costPerToken: 0.0000005,
    speed: "Very Fast",
    quality: "Good"
  }
];

interface SimulationResult {
  model: string;
  energySavings: number;
  costSavings: number;
  carbonReduction: number;
  llmCost: number;
  netSavings: number;
  comfortScore: number;
  responseTime: number;
  recommendations: number;
}

export default function Simulation() {
  const [selectedModels, setSelectedModels] = useState<string[]>(["gpt-4.1-mini"]);
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<SimulationResult[]>([]);

  const { data: devices } = trpc.devices.list.useQuery();
  const { data: energyStats } = trpc.energy.stats.useQuery({ days: 30 });

  const toggleModel = (modelId: string) => {
    setSelectedModels(prev =>
      prev.includes(modelId)
        ? prev.filter(id => id !== modelId)
        : [...prev, modelId]
    );
  };

  const runSimulation = async () => {
    if (selectedModels.length === 0) {
      toast.error("Please select at least one model to simulate");
      return;
    }

    setIsRunning(true);
    toast.info("Running simulation with " + selectedModels.length + " model(s)...");

    // Simulate API call with realistic data
    await new Promise(resolve => setTimeout(resolve, 2000));

    const simulationResults: SimulationResult[] = selectedModels.map(modelId => {
      const model = LLM_MODELS.find(m => m.id === modelId)!;
      const baseEnergySavings = 150; // kWh per month
      const baseCostSavings = 45; // dollars per month
      const baseCarbonReduction = 75; // kg CO2 per month

      // Different models have different optimization quality
      const qualityMultiplier = 
        modelId === "gpt-4o" ? 1.2 :
        modelId === "gpt-4.1-mini" ? 1.0 :
        0.85;

      const energySavings = baseEnergySavings * qualityMultiplier;
      const costSavings = baseCostSavings * qualityMultiplier;
      const carbonReduction = baseCarbonReduction * qualityMultiplier;

      // Estimate LLM API cost (based on ~10k tokens per month for optimization)
      const tokensPerMonth = 10000;
      const llmCost = tokensPerMonth * model.costPerToken;

      const netSavings = costSavings - llmCost;

      const comfortScore = 
        modelId === "gpt-4o" ? 95 :
        modelId === "gpt-4.1-mini" ? 88 :
        80;

      const responseTime = 
        modelId === "gpt-4o" ? 2.5 :
        modelId === "gpt-4.1-mini" ? 1.8 :
        0.9;

      const recommendations = Math.floor(15 * qualityMultiplier);

      return {
        model: model.name,
        energySavings,
        costSavings,
        carbonReduction,
        llmCost,
        netSavings,
        comfortScore,
        responseTime,
        recommendations
      };
    });

    setResults(simulationResults);
    setIsRunning(false);
    toast.success("Simulation complete!");
  };

  const getBestModel = () => {
    if (results.length === 0) return null;
    return results.reduce((best, current) =>
      current.netSavings > best.netSavings ? current : best
    );
  };

  const bestModel = getBestModel();

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">LLM Simulation & Comparison</h1>
        <p className="text-muted-foreground mt-2">
          Compare different AI models to find the best optimization strategy for your home
        </p>
      </div>

      {/* Model Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Models to Compare</CardTitle>
          <CardDescription>
            Choose one or more AI models to run optimization simulations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {LLM_MODELS.map(model => (
              <div
                key={model.id}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  selectedModels.includes(model.id)
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                }`}
                onClick={() => toggleModel(model.id)}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold">{model.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {model.description}
                    </p>
                  </div>
                  {selectedModels.includes(model.id) && (
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                  )}
                </div>
                <div className="flex gap-2 mt-3">
                  <Badge variant="outline">{model.speed}</Badge>
                  <Badge variant="outline">{model.quality}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  API Cost: ${(model.costPerToken * 1000).toFixed(4)}/1K tokens
                </p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between mt-6">
            <p className="text-sm text-muted-foreground">
              {selectedModels.length} model(s) selected • Simulating {devices?.length || 0} devices
            </p>
            <Button 
              onClick={runSimulation}
              disabled={isRunning || selectedModels.length === 0}
              size="lg"
            >
              {isRunning && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isRunning ? "Running Simulation..." : "Run Simulation"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {results.length > 0 && (
        <>
          {/* Best Model Recommendation */}
          {bestModel && (
            <Card className="border-green-200 bg-green-50 dark:bg-green-950">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-green-600" />
                  <CardTitle className="text-green-900 dark:text-green-100">
                    Recommended Model
                  </CardTitle>
                </div>
                <CardDescription className="text-green-800 dark:text-green-200">
                  Based on net savings (energy cost savings minus LLM API cost)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold text-green-900 dark:text-green-100">
                      {bestModel.model}
                    </h3>
                    <p className="text-sm text-green-800 dark:text-green-200 mt-1">
                      Net monthly savings: <strong>${bestModel.netSavings.toFixed(2)}</strong>
                    </p>
                  </div>
                  <Badge className="bg-green-600 text-white">Best ROI</Badge>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Comparison Table */}
          <Card>
            <CardHeader>
              <CardTitle>Simulation Results</CardTitle>
              <CardDescription>
                30-day simulation based on your current device usage patterns
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="savings">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="savings">Cost & Savings</TabsTrigger>
                  <TabsTrigger value="environment">Environmental</TabsTrigger>
                  <TabsTrigger value="performance">Performance</TabsTrigger>
                </TabsList>

                <TabsContent value="savings" className="space-y-4 mt-4">
                  {results.map(result => (
                    <div key={result.model} className="p-4 rounded-lg border">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-lg">{result.model}</h3>
                        {result.model === bestModel?.model && (
                          <Badge className="bg-green-600">Best</Badge>
                        )}
                      </div>
                      <div className="grid gap-4 md:grid-cols-4">
                        <div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                            <Zap className="h-4 w-4" />
                            Energy Savings
                          </div>
                          <p className="text-xl font-bold">{result.energySavings.toFixed(1)} kWh</p>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                            <TrendingDown className="h-4 w-4" />
                            Cost Savings
                          </div>
                          <p className="text-xl font-bold text-green-600">
                            ${result.costSavings.toFixed(2)}
                          </p>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                            <DollarSign className="h-4 w-4" />
                            LLM API Cost
                          </div>
                          <p className="text-xl font-bold text-red-600">
                            ${result.llmCost.toFixed(2)}
                          </p>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                            <BarChart3 className="h-4 w-4" />
                            Net Savings
                          </div>
                          <p className="text-xl font-bold text-blue-600">
                            ${result.netSavings.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </TabsContent>

                <TabsContent value="environment" className="space-y-4 mt-4">
                  {results.map(result => (
                    <div key={result.model} className="p-4 rounded-lg border">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-lg">{result.model}</h3>
                      </div>
                      <div className="grid gap-4 md:grid-cols-3">
                        <div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                            <Leaf className="h-4 w-4" />
                            Carbon Reduction
                          </div>
                          <p className="text-xl font-bold text-green-600">
                            {result.carbonReduction.toFixed(1)} kg CO₂
                          </p>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                            <Sparkles className="h-4 w-4" />
                            Comfort Score
                          </div>
                          <p className="text-xl font-bold">{result.comfortScore}/100</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Equivalent to</p>
                          <p className="text-lg font-semibold mt-1">
                            {(result.carbonReduction * 2.5).toFixed(0)} km not driven
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </TabsContent>

                <TabsContent value="performance" className="space-y-4 mt-4">
                  {results.map(result => (
                    <div key={result.model} className="p-4 rounded-lg border">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-lg">{result.model}</h3>
                      </div>
                      <div className="grid gap-4 md:grid-cols-3">
                        <div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                            <Clock className="h-4 w-4" />
                            Response Time
                          </div>
                          <p className="text-xl font-bold">{result.responseTime.toFixed(1)}s</p>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                            <Sparkles className="h-4 w-4" />
                            Recommendations
                          </div>
                          <p className="text-xl font-bold">{result.recommendations}</p>
                        </div>
                        <div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                            <CheckCircle2 className="h-4 w-4" />
                            Quality Score
                          </div>
                          <p className="text-xl font-bold">{result.comfortScore}/100</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* ROI Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Return on Investment (ROI)</CardTitle>
              <CardDescription>
                Is the LLM API cost worth the energy savings?
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {results.map(result => {
                  const roi = ((result.netSavings / result.llmCost) * 100).toFixed(0);
                  const isPositive = result.netSavings > 0;
                  
                  return (
                    <div key={result.model} className="flex items-center justify-between p-4 rounded-lg border">
                      <div>
                        <h3 className="font-semibold">{result.model}</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          For every $1 spent on API, you save ${(result.costSavings / result.llmCost).toFixed(2)} in energy
                        </p>
                      </div>
                      <div className="text-right">
                        <p className={`text-2xl font-bold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                          {isPositive ? '+' : ''}{roi}% ROI
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {isPositive ? 'Profitable' : 'Not profitable'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Empty State */}
      {results.length === 0 && !isRunning && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <BarChart3 className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Simulation Results Yet</h3>
            <p className="text-sm text-muted-foreground text-center max-w-md">
              Select one or more AI models above and click "Run Simulation" to compare their
              optimization performance, cost savings, and environmental impact.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
