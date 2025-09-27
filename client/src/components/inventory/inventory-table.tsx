import { useState } from "react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Package, Edit, Trash2, Search, Filter } from "lucide-react";
import type { InventoryItem, Category } from "@shared/schema";

interface InventoryTableProps {
  items: InventoryItem[];
  categories: Category[];
  isLoading: boolean;
  onEdit: (item: InventoryItem) => void;
  onDelete: (id: string) => void;
}

export default function InventoryTable({ 
  items, 
  categories, 
  isLoading, 
  onEdit, 
  onDelete 
}: InventoryTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [stockFilter, setStockFilter] = useState<string>("all");

  const getCategoryName = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.name || 'Uncategorized';
  };

  const getStockStatus = (item: InventoryItem) => {
    const currentStock = item.currentStock ?? 0;
    const minThreshold = item.minThreshold ?? 0;
    const maxThreshold = item.maxThreshold ?? 100;
    
    if (currentStock <= minThreshold) {
      return { label: 'Low Stock', color: 'bg-destructive/10 text-destructive' };
    } else if (currentStock >= maxThreshold) {
      return { label: 'Overstocked', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400' };
    } else {
      return { label: 'In Stock', color: 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400' };
    }
  };

  // Filter items based on search and filters
  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === "all" || item.categoryId === selectedCategory;
    
    const currentStock = item.currentStock ?? 0;
    const minThreshold = item.minThreshold ?? 0;
    const maxThreshold = item.maxThreshold ?? 100;
    
    const matchesStock = stockFilter === "all" || 
                        (stockFilter === "low" && currentStock <= minThreshold) ||
                        (stockFilter === "normal" && currentStock > minThreshold && currentStock < maxThreshold) ||
                        (stockFilter === "high" && currentStock >= maxThreshold);

    return matchesSearch && matchesCategory && matchesStock;
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Inventory Items</CardTitle>
          <CardDescription>Loading inventory data...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse flex space-x-4" data-testid={`skeleton-row-${i}`}>
                <div className="w-8 h-8 bg-muted rounded"></div>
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
    <Card data-testid="inventory-table-card">
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
          <div>
            <CardTitle>Inventory Items</CardTitle>
            <CardDescription>
              Manage your educational supplies and resources
            </CardDescription>
          </div>
          
          <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 md:w-64"
                data-testid="input-search-items"
              />
            </div>
            
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="md:w-48" data-testid="select-category-filter">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={stockFilter} onValueChange={setStockFilter}>
              <SelectTrigger className="md:w-36" data-testid="select-stock-filter">
                <SelectValue placeholder="Stock level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="low">Low Stock</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="high">Overstocked</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        {filteredItems.length === 0 ? (
          <div className="text-center py-12" data-testid="empty-inventory">
            <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">
              {items.length === 0 ? "No inventory items yet" : "No items match your filters"}
            </h3>
            <p className="text-muted-foreground">
              {items.length === 0 
                ? "Add your first inventory item to get started with tracking your educational supplies."
                : "Try adjusting your search terms or filters to find what you're looking for."
              }
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Current Stock</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Unit Price</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.map((item) => {
                  const status = getStockStatus(item);
                  return (
                    <TableRow key={item.id} data-testid={`inventory-row-${item.id}`}>
                      <TableCell className="font-medium">
                        <div>
                          <div className="font-medium" data-testid={`item-name-${item.id}`}>
                            {item.name}
                          </div>
                          {item.description && (
                            <div className="text-sm text-muted-foreground" data-testid={`item-description-${item.id}`}>
                              {item.description}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell data-testid={`item-category-${item.id}`}>
                        {item.categoryId ? getCategoryName(item.categoryId) : 'Uncategorized'}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium" data-testid={`item-stock-${item.id}`}>
                            {item.currentStock}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            Min: {item.minThreshold} | Max: {item.maxThreshold}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={status.color} data-testid={`item-status-${item.id}`}>
                          {status.label}
                        </Badge>
                      </TableCell>
                      <TableCell data-testid={`item-price-${item.id}`}>
                        ${parseFloat(item.unitPrice || "0").toFixed(2)}
                      </TableCell>
                      <TableCell data-testid={`item-location-${item.id}`}>
                        {item.location || '-'}
                      </TableCell>
                      <TableCell data-testid={`item-sku-${item.id}`}>
                        {item.sku || '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onEdit(item)}
                            data-testid={`button-edit-${item.id}`}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onDelete(item.id)}
                            className="text-destructive hover:text-destructive"
                            data-testid={`button-delete-${item.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
