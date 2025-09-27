import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Package, Settings } from "lucide-react";
import type { InventoryItem } from "@shared/schema";

export default function LowStockAlerts() {
  const { data: lowStockItems = [], isLoading } = useQuery({
    queryKey: ["/api/dashboard/low-stock"],
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
  });

  const getCategoryName = (categoryId: string) => {
    const category = categories.find((c: any) => c.id === categoryId);
    return category?.name || 'Uncategorized';
  };

  const getStockPercentage = (current: number, threshold: number) => {
    if (threshold === 0) return 0;
    return Math.min((current / threshold) * 100, 100);
  };

  const getAlertLevel = (current: number, threshold: number) => {
    const percentage = getStockPercentage(current, threshold);
    if (percentage <= 30) return { level: 'Critical', color: 'bg-destructive/10 text-destructive' };
    if (percentage <= 60) return { level: 'Low', color: 'bg-chart-3/10 text-chart-3' };
    return { level: 'Warning', color: 'bg-chart-1/10 text-chart-1' };
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Items Requiring Attention</CardTitle>
          <CardDescription>Loading low stock items...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse p-4 border border-border rounded-lg" data-testid={`skeleton-low-stock-${i}`}>
                <div className="h-16 bg-muted rounded mb-3"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="low-stock-alerts-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Items Requiring Attention</CardTitle>
            <CardDescription>Items below the configured threshold levels</CardDescription>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            data-testid="button-configure-thresholds"
          >
            <Settings className="w-4 h-4 mr-2" />
            Configure Thresholds
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {lowStockItems.length === 0 ? (
          <div className="text-center py-8" data-testid="empty-low-stock">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <div className="text-muted-foreground">All items are well stocked</div>
            <p className="text-sm text-muted-foreground mt-2">
              Low stock alerts will appear here when items fall below their thresholds
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {lowStockItems.map((item: InventoryItem) => {
              const alertLevel = getAlertLevel(item.currentStock, item.minThreshold);
              const percentage = getStockPercentage(item.currentStock, item.minThreshold);
              
              return (
                <div 
                  key={item.id}
                  className="p-4 border border-destructive/20 bg-destructive/5 rounded-lg"
                  data-testid={`low-stock-item-${item.id}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-secondary rounded-md flex items-center justify-center">
                        <Package className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div>
                        <h4 className="font-medium" data-testid={`item-name-${item.id}`}>
                          {item.name}
                        </h4>
                        <p className="text-sm text-muted-foreground" data-testid={`item-category-${item.id}`}>
                          {getCategoryName(item.categoryId)}
                        </p>
                      </div>
                    </div>
                    <Badge 
                      className={alertLevel.color}
                      data-testid={`alert-level-${item.id}`}
                    >
                      {alertLevel.level}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Current Stock:</span>
                      <span 
                        className="font-medium text-destructive"
                        data-testid={`current-stock-${item.id}`}
                      >
                        {item.currentStock}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Threshold:</span>
                      <span 
                        className="text-muted-foreground"
                        data-testid={`threshold-${item.id}`}
                      >
                        {item.minThreshold}
                      </span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          percentage <= 30 ? 'bg-destructive' : 
                          percentage <= 60 ? 'bg-chart-3' : 'bg-chart-1'
                        }`}
                        style={{ width: `${Math.max(percentage, 5)}%` }}
                        data-testid={`progress-bar-${item.id}`}
                      ></div>
                    </div>
                  </div>
                  
                  <Button 
                    className="w-full mt-3"
                    size="sm"
                    data-testid={`button-reorder-${item.id}`}
                  >
                    Reorder Now
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
