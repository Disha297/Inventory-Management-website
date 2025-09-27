import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import SummaryCards from "@/components/dashboard/summary-cards";
import RecentActivity from "@/components/dashboard/recent-activity";
import LowStockAlerts from "@/components/dashboard/low-stock-alerts";
import AiInsights from "@/components/dashboard/ai-insights";

export default function Dashboard() {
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
    <div className="min-h-screen flex bg-background" data-testid="dashboard-page">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Inventory Dashboard"
          description="Monitor your educational supplies and resources"
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          {/* Summary Cards */}
          <SummaryCards />
          
          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
            {/* Recent Activity - Takes 2/3 of the space */}
            <div className="lg:col-span-2">
              <RecentActivity />
            </div>
            
            {/* Side Panel - Takes 1/3 of the space */}
            <div className="space-y-6">
              <AiInsights />
            </div>
          </div>
          
          {/* Low Stock Alerts */}
          <div className="mt-8">
            <LowStockAlerts />
          </div>
        </main>
      </div>
    </div>
  );
}
