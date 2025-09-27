import { useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, TrendingUp, Target, Zap } from "lucide-react";

export default function Analytics() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: predictions = [], isLoading: predictionsLoading } = useQuery({
    queryKey: ["/api/analytics/predictions"],
  });

  const { data: items = [] } = useQuery({
    queryKey: ["/api/inventory"],
  });

  const generatePredictionMutation = useMutation({
    mutationFn: async (itemId: string) => {
      return await apiRequest("POST", "/api/analytics/generate-prediction", { itemId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/predictions"] });
      toast({
        title: "Success",
        description: "AI prediction generated successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to generate prediction",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen flex bg-background" data-testid="analytics-page">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="AI Analytics"
          description="Predictive insights powered by OpenAI"
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          {/* AI Insights Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="border-border" data-testid="card-total-predictions">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Predictions</CardTitle>
                <Brain className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-total-predictions">
                  {predictions.length}
                </div>
                <p className="text-xs text-muted-foreground">
                  AI-generated insights
                </p>
              </CardContent>
            </Card>

            <Card className="border-border" data-testid="card-accuracy">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Confidence</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-avg-confidence">
                  {predictions.length > 0 
                    ? Math.round(predictions.reduce((acc: number, p: any) => acc + (parseFloat(p.confidence) || 0), 0) / predictions.length * 100)
                    : 0
                  }%
                </div>
                <p className="text-xs text-muted-foreground">
                  Model accuracy
                </p>
              </CardContent>
            </Card>

            <Card className="border-border" data-testid="card-items-analyzed">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Items Analyzed</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-items-analyzed">
                  {new Set(predictions.map((p: any) => p.itemId)).size}
                </div>
                <p className="text-xs text-muted-foreground">
                  Out of {items.length} total items
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Generate Predictions */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Zap className="w-5 h-5" />
                <span>Generate AI Predictions</span>
              </CardTitle>
              <CardDescription>
                Use OpenAI to analyze inventory patterns and predict future needs
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.slice(0, 6).map((item: any) => (
                  <div 
                    key={item.id} 
                    className="p-4 border border-border rounded-lg"
                    data-testid={`item-card-${item.id}`}
                  >
                    <h3 className="font-medium mb-2" data-testid={`item-name-${item.id}`}>
                      {item.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      Current Stock: {item.currentStock}
                    </p>
                    <Button 
                      size="sm" 
                      className="w-full"
                      onClick={() => generatePredictionMutation.mutate(item.id)}
                      disabled={generatePredictionMutation.isPending}
                      data-testid={`button-predict-${item.id}`}
                    >
                      <Brain className="w-4 h-4 mr-2" />
                      Generate Prediction
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Predictions */}
          <Card>
            <CardHeader>
              <CardTitle>Recent AI Predictions</CardTitle>
              <CardDescription>
                Latest insights and recommendations from our AI model
              </CardDescription>
            </CardHeader>
            <CardContent>
              {predictionsLoading ? (
                <div className="text-center py-8" data-testid="loading-predictions">
                  <div className="text-muted-foreground">Loading predictions...</div>
                </div>
              ) : predictions.length === 0 ? (
                <div className="text-center py-8" data-testid="empty-predictions">
                  <Brain className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <div className="text-muted-foreground">No predictions generated yet</div>
                  <p className="text-sm text-muted-foreground mt-2">
                    Generate your first AI prediction using the tools above
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {predictions.map((prediction: any) => {
                    const item = items.find((i: any) => i.id === prediction.itemId);
                    return (
                      <div 
                        key={prediction.id}
                        className="p-4 border border-border rounded-lg"
                        data-testid={`prediction-${prediction.id}`}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-medium" data-testid={`prediction-item-${prediction.id}`}>
                              {item?.name || 'Unknown Item'}
                            </h3>
                            <div className="flex items-center space-x-2 mt-1">
                              <span className="text-sm text-muted-foreground">
                                Confidence: {Math.round((parseFloat(prediction.confidence) || 0) * 100)}%
                              </span>
                              <span className="text-sm text-muted-foreground">
                                {new Date(prediction.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="bg-accent/50 p-3 rounded-md">
                          <p className="text-sm" data-testid={`prediction-content-${prediction.id}`}>
                            {typeof prediction.prediction === 'object' 
                              ? JSON.stringify(prediction.prediction, null, 2)
                              : prediction.prediction || 'No prediction data available'
                            }
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
