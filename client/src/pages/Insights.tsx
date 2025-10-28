import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Award, 
  TrendingUp, 
  AlertTriangle, 
  Zap, 
  Leaf,
  Download,
  Target,
  Bell
} from "lucide-react";
import { toast } from "sonner";

export default function Insights() {
  const { data: score, isLoading: scoreLoading } = trpc.sustainability.getScore.useQuery();
  const { data: reportData } = trpc.sustainability.getReport.useQuery();
  const { data: anomalies, isLoading: anomaliesLoading } = trpc.anomalies.detect.useQuery();

  const handleExportReport = () => {
    if (!reportData?.report) {
      toast.error("No report data available");
      return;
    }

    // Create downloadable text file
    const blob = new Blob([reportData.report], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sustainability-report-${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast.success("Report downloaded successfully");
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'default';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
      case 'high':
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'medium':
        return <AlertTriangle className="h-5 w-5 text-orange-500" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
    }
  };

  return (
    <div className="container py-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Energy Insights</h1>
        <p className="text-muted-foreground mt-1">
          Sustainability scoring, anomaly detection, and actionable recommendations
        </p>
      </div>

      {/* Sustainability Score Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Sustainability Score
              </CardTitle>
              <CardDescription>Your home energy efficiency rating</CardDescription>
            </div>
            <Button onClick={handleExportReport} variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {scoreLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading score...</div>
          ) : score ? (
            <div className="space-y-6">
              {/* Score Display */}
              <div className="flex items-center gap-8">
                <div className="text-center">
                  <div 
                    className="text-6xl font-bold mb-2" 
                    style={{ color: score.color }}
                  >
                    {score.grade}
                  </div>
                  <div className="text-sm text-muted-foreground">{score.category}</div>
                  <div className="text-2xl font-semibold mt-2">{score.score}/100</div>
                </div>

                <div className="flex-1 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">vs Average Household</span>
                    <span className={score.benchmarkComparison.vsAverage > 0 ? "text-green-600 font-medium" : "text-red-600 font-medium"}>
                      {score.benchmarkComparison.vsAverage > 0 ? '+' : ''}{score.benchmarkComparison.vsAverage}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">vs Efficient Homes (Top 10%)</span>
                    <span className={score.benchmarkComparison.vsEfficient > 0 ? "text-green-600 font-medium" : "text-red-600 font-medium"}>
                      {score.benchmarkComparison.vsEfficient > 0 ? '+' : ''}{score.benchmarkComparison.vsEfficient}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Strengths */}
              {score.strengths.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-green-600" />
                    Strengths
                  </h3>
                  <ul className="space-y-1">
                    {score.strengths.map((strength, i) => (
                      <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className="text-green-600 mt-0.5">✓</span>
                        <span>{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Improvements */}
              {score.improvements.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <Target className="h-4 w-4 text-orange-600" />
                    Areas for Improvement
                  </h3>
                  <ul className="space-y-1">
                    {score.improvements.map((improvement, i) => (
                      <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className="text-orange-600 mt-0.5">→</span>
                        <span>{improvement}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">No score data available</div>
          )}
        </CardContent>
      </Card>

      {/* Anomaly Detection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            AI-Powered Anomaly Detection
          </CardTitle>
          <CardDescription>
            Unusual consumption patterns and potential issues
          </CardDescription>
        </CardHeader>
        <CardContent>
          {anomaliesLoading ? (
            <div className="text-center py-8 text-muted-foreground">Analyzing patterns...</div>
          ) : anomalies && anomalies.length > 0 ? (
            <div className="space-y-3">
              {anomalies.map((anomaly) => (
                <Alert key={anomaly.id} variant={getSeverityColor(anomaly.severity) as any}>
                  <div className="flex items-start gap-3">
                    {getSeverityIcon(anomaly.severity)}
                    <div className="flex-1">
                      <AlertTitle className="mb-1 flex items-center gap-2">
                        {anomaly.title}
                        <Badge variant={getSeverityColor(anomaly.severity) as any} className="text-xs">
                          {anomaly.severity}
                        </Badge>
                      </AlertTitle>
                      <AlertDescription className="space-y-2">
                        <p className="text-sm">{anomaly.description}</p>
                        <p className="text-sm font-medium">
                          💡 {anomaly.recommendation}
                        </p>
                        {anomaly.estimatedCost > 0 && (
                          <p className="text-xs text-muted-foreground">
                            Potential cost: ${anomaly.estimatedCost.toFixed(2)}/day
                          </p>
                        )}
                      </AlertDescription>
                    </div>
                  </div>
                </Alert>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Leaf className="h-12 w-12 text-green-500 mx-auto mb-3" />
              <p className="text-muted-foreground">No anomalies detected</p>
              <p className="text-sm text-muted-foreground mt-1">
                Your energy consumption patterns look normal
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Manage your energy insights and notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button className="w-full" variant="outline" onClick={handleExportReport}>
            <Download className="h-4 w-4 mr-2" />
            Export Full Sustainability Report
          </Button>
          <Button className="w-full" variant="outline" disabled>
            <Bell className="h-4 w-4 mr-2" />
            Configure Anomaly Notifications (Coming Soon)
          </Button>
          <Button className="w-full" variant="outline" disabled>
            <Target className="h-4 w-4 mr-2" />
            Set Energy Savings Goals (Coming Soon)
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
