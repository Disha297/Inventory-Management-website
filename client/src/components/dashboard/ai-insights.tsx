import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, TrendingUp, Lightbulb, Zap, RefreshCw } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function AiInsights() {
  const [isGenerating, setIsGenerating] = useState(false);

  const { data: items = [] } = useQuery({
    queryKey: ["/api/inventory"],
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ["/api/transactions"],
  });

  const generateInsightMutation = useMutation({
    mutationFn: async () => {
      if (items.length === 0) return null;
      const randomItem = items[Math.floor(Math.random() * items.length)];
      return await apiRequest("POST", "/api/analytics/generate-prediction", { 
        itemId: randomItem.id 
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/predictions"] });
    },
  });

  const handleGenerateInsight = async () => {
    setIsGenerating(true);
    try {
      await generateInsightMutation.mutateAsync();
    } catch (error) {
      console.error("Failed to generate insight:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  // Sample insights based on current data
  const getUsageInsight = () => {
    if (items.length === 0) return null;
    
    const lowStockCount = items.filter((item: any) => item.currentStock <= item.minThreshold).length;
    const totalValue = items.reduce((sum: number, item: any) => sum + (item.currentStock * parseFloat(item.unitPrice || 0)), 0);
    
    if (lowStockCount > items.length * 0.2) {
      return {
        insight: "High number of low-stock items detected. Consider implementing bulk ordering for frequently used supplies.",
        type: "optimization",
        confidence: 0.85
      };
    } else if (totalValue > 10000) {
      return {
        insight: "Inventory value is high. Monitor usage patterns to optimize stock levels and reduce carrying costs.",
        type: "trend",
        confidence: 0.78
      };
    } else {
      return {
        insight: "Stock levels are well-maintained. Current inventory management practices are effective.",
        type: "trend",
        confidence: 0.92
      };
    }
  };

  const getPredictionInsight = () => {
    const recentTransactions = transactions.slice(0, 10);
    const outTransactions = recentTransactions.filter((t: any) => t.type === 'out').length;
    const inTransactions = recentTransactions.filter((t: any) => t.type === 'in').length;
    
    if (outTransactions > inTransactions * 2) {
      return {
        insight: "Usage rate is exceeding restocking rate. Proactive ordering recommended for high-usage items.",
        type: "prediction",
        confidence: 0.89
      };
    } else {
      return {
        insight: "Current restocking patterns align well with usage trends. Maintain current ordering schedule.",
        type: "prediction",
        confidence: 0.83
      };
    }
  };

  const usageInsight = getUsageInsight();
  const predictionInsight = getPredictionInsight();

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'prediction':
        return <Brain className="w-4 h-4 text-primary" />;
      case 'optimization':
        return <Lightbulb className="w-4 h-4 text-chart-3" />;
      default:
        return <TrendingUp className="w-4 h-4 text-chart-2" />;
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return "bg-chart-2/10 text-chart-2";
    if (confidence >= 0.6) return "bg-chart-3/10 text-chart-3";
    return "bg-chart-1/10 text-chart-1";
  };

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <Card data-testid="ai-quick-actions">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Zap className="w-5 h-5" />
            <span>Quick Actions</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button 
            className="w-full justify-start" 
            variant="outline"
            data-testid="button-generate-report"
          >
            <Brain className="w-4 h-4 mr-3" />
            Generate Progress Report
          </Button>
          
          <Button 
            className="w-full justify-start" 
            variant="outline"
            data-testid="button-bulk-upload"
          >
            <TrendingUp className="w-4 h-4 mr-3" />
            Bulk Upload Items
          </Button>
          
          <Button 
            className="w-full justify-start" 
            variant="outline"
            data-testid="button-export-data"
          >
            <Lightbulb className="w-4 h-4 mr-3" />
            Export Data
          </Button>
        </CardContent>
      </Card>

      {/* AI Insights */}
      <Card data-testid="ai-insights-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Brain className="w-5 h-5" />
                <span>AI Inventory Insights</span>
              </CardTitle>
              <CardDescription>Powered by advanced analytics</CardDescription>
            </div>
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleGenerateInsight}
              disabled={isGenerating || items.length === 0}
              data-testid="button-refresh-insights"
            >
              <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {usageInsight && (
            <div className="p-4 bg-accent rounded-lg" data-testid="usage-insight">
              <div className="flex items-start space-x-3">
                {getInsightIcon(usageInsight.type)}
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <p className="font-medium text-sm">Usage Pattern</p>
                    <Badge className={getConfidenceColor(usageInsight.confidence)}>
                      {Math.round(usageInsight.confidence * 100)}% confidence
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {usageInsight.insight}
                  </p>
                </div>
              </div>
            </div>
          )}

          {predictionInsight && (
            <div className="p-4 bg-accent rounded-lg" data-testid="prediction-insight">
              <div className="flex items-start space-x-3">
                {getInsightIcon(predictionInsight.type)}
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <p className="font-medium text-sm">Prediction Model</p>
                    <Badge className={getConfidenceColor(predictionInsight.confidence)}>
                      {Math.round(predictionInsight.confidence * 100)}% confidence
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {predictionInsight.insight}
                  </p>
                </div>
              </div>
            </div>
          )}

          {items.length === 0 && (
            <div className="text-center py-4" data-testid="empty-insights">
              <Brain className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                Add inventory items to generate AI insights
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Category Overview */}
      <Card data-testid="category-overview">
        <CardHeader>
          <CardTitle>Category Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {items.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No categories to display
              </p>
            ) : (
              // Group items by category for overview
              (() => {
                const categoryGroups = items.reduce((acc: any, item: any) => {
                  const category = item.categoryId || 'uncategorized';
                  acc[category] = (acc[category] || 0) + 1;
                  return acc;
                }, {});

                return Object.entries(categoryGroups).slice(0, 4).map(([categoryId, count], index) => (
                  <div key={categoryId} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div 
                        className={`w-3 h-3 rounded-full ${
                          index === 0 ? 'bg-chart-1' :
                          index === 1 ? 'bg-chart-2' :
                          index === 2 ? 'bg-chart-3' :
                          'bg-chart-4'
                        }`}
                      ></div>
                      <span className="text-sm" data-testid={`category-name-${categoryId}`}>
                        {categoryId === 'uncategorized' ? 'Uncategorized' : `Category ${categoryId.slice(0, 8)}`}
                      </span>
                    </div>
                    <span className="text-sm font-medium" data-testid={`category-count-${categoryId}`}>
                      {count}
                    </span>
                  </div>
                ));
              })()
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
