import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bot, TrendingDown, Lightbulb, Loader2, Brain, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

export default function Agents() {
  const [activeTab, setActiveTab] = useState<"patterns" | "recommendations" | "savings">("patterns");

  const { data: patterns, isLoading: patternsLoading, refetch: refetchPatterns } = 
    trpc.agents.analyzePatterns.useQuery(undefined, { enabled: activeTab === "patterns" });
  
  const { data: recommendations, isLoading: recsLoading, refetch: refetchRecs } = 
    trpc.agents.getRecommendations.useQuery(undefined, { enabled: activeTab === "recommendations" });
  
  const { data: savings, isLoading: savingsLoading, refetch: refetchSavings } = 
    trpc.agents.analyzeSavings.useQuery(undefined, { enabled: activeTab === "savings" });

  const { data: decisions } = trpc.agents.decisions.useQuery({ limit: 10 });

  const optimizeMutation = trpc.agents.optimize.useMutation({
    onSuccess: (data) => {
      toast.success(`Created ${data.schedules.length} optimized schedules!`);
      refetchPatterns();
      refetchRecs();
      refetchSavings();
    },
    onError: (error) => {
      toast.error(`Optimization failed: ${error.message}`);
    }
  });

  const handleOptimize = () => {
    optimizeMutation.mutate({});
  };

  const isLoading = patternsLoading || recsLoading || savingsLoading;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Agents</h1>
          <p className="text-muted-foreground mt-2">
            AI-powered insights and optimization for your energy usage
          </p>
        </div>
        <Button onClick={handleOptimize} disabled={optimizeMutation.isPending}>
          {optimizeMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          <Sparkles className="mr-2 h-4 w-4" />
          Run Optimization
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b">
        <button
          onClick={() => setActiveTab("patterns")}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === "patterns"
              ? "border-b-2 border-primary text-primary"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Brain className="inline-block mr-2 h-4 w-4" />
          Usage Patterns
        </button>
        <button
          onClick={() => setActiveTab("recommendations")}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === "recommendations"
              ? "border-b-2 border-primary text-primary"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Lightbulb className="inline-block mr-2 h-4 w-4" />
          Recommendations
        </button>
        <button
          onClick={() => setActiveTab("savings")}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === "savings"
              ? "border-b-2 border-primary text-primary"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <TrendingDown className="inline-block mr-2 h-4 w-4" />
          Savings Opportunities
        </button>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <>
          {/* Usage Patterns */}
          {activeTab === "patterns" && patterns && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Analysis Summary</CardTitle>
                  <CardDescription>
                    AI-generated insights from your energy usage patterns
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Streamdown>{patterns.analysis.summary}</Streamdown>
                </CardContent>
              </Card>

              <div className="grid gap-4 md:grid-cols-2">
                {patterns.analysis.insights.map((insight: any, idx: number) => (
                  <Card key={idx}>
                    <CardHeader>
                      <CardTitle className="text-base">{insight.category}</CardTitle>
                      <CardDescription className="capitalize">
                        Priority: {insight.priority}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm">{insight.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Device Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {patterns.patterns.map((pattern: any) => (
                      <div key={pattern.deviceId} className="flex items-center justify-between p-3 rounded-lg border">
                        <div>
                          <p className="font-medium">{pattern.deviceName}</p>
                          <p className="text-sm text-muted-foreground">
                            Avg: {Math.round(pattern.avgUsage)}W • {pattern.recordCount} records
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">${(pattern.totalCost / 100).toFixed(2)}</p>
                          <p className="text-xs text-muted-foreground">30 days</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Recommendations */}
          {activeTab === "recommendations" && recommendations && (
            <div className="grid gap-4 md:grid-cols-2">
              {recommendations.recommendations.map((rec: any, idx: number) => (
                <Card key={idx}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-base">{rec.title}</CardTitle>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        rec.difficulty === "easy" ? "bg-green-100 text-green-700" :
                        rec.difficulty === "medium" ? "bg-yellow-100 text-yellow-700" :
                        "bg-red-100 text-red-700"
                      }`}>
                        {rec.difficulty}
                      </span>
                    </div>
                    <CardDescription>
                      Est. savings: {rec.estimatedSavings}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{rec.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Savings Opportunities */}
          {activeTab === "savings" && savings && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Total Potential Savings</CardTitle>
                  <CardDescription>
                    Estimated monthly savings from optimization
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold">
                    ${(savings.totalPotentialSavings / 100).toFixed(2)}
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">per month</p>
                </CardContent>
              </Card>

              <div className="space-y-3">
                {savings.opportunities.map((opp: any, idx: number) => (
                  <Card key={idx}>
                    <CardHeader>
                      <CardTitle className="text-base">{opp.deviceName}</CardTitle>
                      <CardDescription>
                        Current cost: ${(opp.currentCost / 100).toFixed(2)}/month
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <p className="text-sm flex-1">{opp.action}</p>
                        <div className="text-right">
                          <p className="font-medium text-green-600">
                            -${(opp.potentialSavings / 100).toFixed(2)}
                          </p>
                          <p className="text-xs text-muted-foreground">potential savings</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Recent Agent Decisions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent AI Decisions</CardTitle>
          <CardDescription>
            Log of recent actions taken by AI agents
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!decisions || decisions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No decisions logged yet</p>
          ) : (
            <div className="space-y-3">
              {decisions.map((decision: any) => (
                <div key={decision.id} className="p-3 rounded-lg border">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium capitalize">{decision.agentType} Agent</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(decision.timestamp).toLocaleString()}
                    </span>
                  </div>
                  {decision.reasoning && (
                    <p className="text-sm text-muted-foreground">{decision.reasoning}</p>
                  )}
                  <span className={`text-xs px-2 py-1 rounded-full mt-2 inline-block ${
                    decision.outcome === "success" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"
                  }`}>
                    {decision.outcome}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
