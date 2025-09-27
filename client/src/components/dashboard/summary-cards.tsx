import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, AlertTriangle, DollarSign, Tags } from "lucide-react";
import type { DashboardStats } from "@shared/schema";

export default function SummaryCards() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse" data-testid={`skeleton-card-${i}`}>
            <CardContent className="p-6">
              <div className="h-16 bg-muted rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="summary-cards">
      <Card className="border-border" data-testid="card-total-items">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Total Items</CardTitle>
          <Package className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold" data-testid="text-total-items">
            {stats?.totalItems || 0}
          </div>
          <p className="text-xs text-muted-foreground">
            <span className="text-chart-2">+12%</span> from last month
          </p>
        </CardContent>
      </Card>

      <Card className="border-border" data-testid="card-low-stock-items">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Low Stock Items</CardTitle>
          <AlertTriangle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-destructive" data-testid="text-low-stock-items">
            {stats?.lowStockItems || 0}
          </div>
          <p className="text-xs text-muted-foreground">
            <span className="text-destructive">+3</span> since yesterday
          </p>
        </CardContent>
      </Card>

      <Card className="border-border" data-testid="card-total-value">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Total Value</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold" data-testid="text-total-value">
            ${stats?.totalValue?.toLocaleString() || '0'}
          </div>
          <p className="text-xs text-muted-foreground">
            <span className="text-chart-2">+8%</span> from last month
          </p>
        </CardContent>
      </Card>

      <Card className="border-border" data-testid="card-categories">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Categories</CardTitle>
          <Tags className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold" data-testid="text-categories">
            {stats?.categoriesCount || 0}
          </div>
          <p className="text-xs text-muted-foreground">
            <span className="text-chart-2">+2</span> new categories
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
