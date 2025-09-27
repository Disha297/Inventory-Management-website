import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Package, Plus, Minus, RotateCcw } from "lucide-react";
import type { InventoryTransaction } from "@shared/schema";

export default function RecentActivity() {
  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ["/api/dashboard/recent-activity"],
  });

  const { data: items = [] } = useQuery({
    queryKey: ["/api/inventory"],
  });

  const getItemName = (itemId: string) => {
    const item = items.find((i: any) => i.id === itemId);
    return item?.name || 'Unknown Item';
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'in':
        return <Plus className="w-4 h-4 text-chart-2" />;
      case 'out':
        return <Minus className="w-4 h-4 text-destructive" />;
      case 'adjustment':
        return <RotateCcw className="w-4 h-4 text-chart-3" />;
      default:
        return <Package className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getTransactionAction = (type: string) => {
    switch (type) {
      case 'in':
        return 'Stock Added';
      case 'out':
        return 'Stock Used';
      case 'adjustment':
        return 'Stock Adjusted';
      default:
        return 'Unknown Action';
    }
  };

  const getQuantityDisplay = (transaction: InventoryTransaction) => {
    const prefix = transaction.type === 'in' ? '+' : transaction.type === 'out' ? '-' : '';
    return `${prefix}${transaction.quantity}`;
  };

  const getStatusBadge = (type: string, quantity: number) => {
    if (type === 'in') {
      return <Badge className="bg-chart-2/10 text-chart-2">Completed</Badge>;
    } else if (type === 'out') {
      return <Badge className="bg-destructive/10 text-destructive">Used</Badge>;
    } else {
      return <Badge className="bg-chart-3/10 text-chart-3">Adjusted</Badge>;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Inventory Activity</CardTitle>
          <CardDescription>Loading recent transactions...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse flex space-x-4" data-testid={`skeleton-transaction-${i}`}>
                <div className="w-8 h-8 bg-muted rounded-md"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="recent-activity-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Recent Inventory Activity</CardTitle>
            <CardDescription>Latest stock movements and transactions</CardDescription>
          </div>
          <Button variant="ghost" size="sm" data-testid="button-view-all">
            View All
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <div className="text-center py-8" data-testid="empty-activity">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <div className="text-muted-foreground">No recent activity</div>
            <p className="text-sm text-muted-foreground mt-2">
              Inventory transactions will appear here
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-border">
                <tr className="text-left">
                  <th className="pb-3 text-sm font-medium text-muted-foreground">Item</th>
                  <th className="pb-3 text-sm font-medium text-muted-foreground">Action</th>
                  <th className="pb-3 text-sm font-medium text-muted-foreground">Quantity</th>
                  <th className="pb-3 text-sm font-medium text-muted-foreground">Status</th>
                  <th className="pb-3 text-sm font-medium text-muted-foreground">Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.slice(0, 10).map((transaction: InventoryTransaction) => (
                  <tr 
                    key={transaction.id} 
                    className="border-b border-border last:border-0"
                    data-testid={`transaction-row-${transaction.id}`}
                  >
                    <td className="py-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-secondary rounded-md flex items-center justify-center">
                          {getTransactionIcon(transaction.type)}
                        </div>
                        <span className="font-medium" data-testid={`transaction-item-${transaction.id}`}>
                          {getItemName(transaction.itemId || '')}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 text-muted-foreground" data-testid={`transaction-action-${transaction.id}`}>
                      {getTransactionAction(transaction.type)}
                    </td>
                    <td className="py-3 font-medium" data-testid={`transaction-quantity-${transaction.id}`}>
                      {getQuantityDisplay(transaction)}
                    </td>
                    <td className="py-3" data-testid={`transaction-status-${transaction.id}`}>
                      {getStatusBadge(transaction.type, transaction.quantity)}
                    </td>
                    <td className="py-3 text-muted-foreground text-sm" data-testid={`transaction-date-${transaction.id}`}>
                      {transaction.createdAt ? new Date(transaction.createdAt).toLocaleDateString() : 'Unknown date'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
