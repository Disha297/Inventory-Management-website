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
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Calendar, TrendingUp } from "lucide-react";
import type { Report } from "@shared/schema";

export default function Reports() {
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

  const { data: reports = [], isLoading: reportsLoading } = useQuery({
    queryKey: ["/api/reports"],
  });

  const generateReportMutation = useMutation({
    mutationFn: async (data: { type: string; title: string }) => {
      return await apiRequest("POST", "/api/reports/generate", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
      toast({
        title: "Success",
        description: "Report generated successfully",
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
        description: "Failed to generate report",
        variant: "destructive",
      });
    },
  });

  const handleGenerateReport = (type: string) => {
    generateReportMutation.mutate({
      type,
      title: `${type.charAt(0).toUpperCase() + type.slice(1)} Report - ${new Date().toLocaleDateString()}`,
    });
  };

  const getReportTypeColor = (type: string) => {
    switch (type) {
      case 'daily':
        return 'bg-chart-1/10 text-chart-1';
      case 'weekly':
        return 'bg-chart-2/10 text-chart-2';
      case 'monthly':
        return 'bg-chart-3/10 text-chart-3';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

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
    <div className="min-h-screen flex bg-background" data-testid="reports-page">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Progress Reports"
          description="Generate and view inventory reports"
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="border-border hover:shadow-lg transition-shadow" data-testid="card-daily-report">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-chart-1/10 rounded-lg flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-chart-1" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Daily Report</CardTitle>
                    <CardDescription>Generate today's inventory summary</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => handleGenerateReport('daily')}
                  disabled={generateReportMutation.isPending}
                  className="w-full"
                  data-testid="button-generate-daily"
                >
                  Generate Daily Report
                </Button>
              </CardContent>
            </Card>

            <Card className="border-border hover:shadow-lg transition-shadow" data-testid="card-weekly-report">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-chart-2/10 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-chart-2" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Weekly Report</CardTitle>
                    <CardDescription>Generate this week's trends</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => handleGenerateReport('weekly')}
                  disabled={generateReportMutation.isPending}
                  className="w-full"
                  data-testid="button-generate-weekly"
                >
                  Generate Weekly Report
                </Button>
              </CardContent>
            </Card>

            <Card className="border-border hover:shadow-lg transition-shadow" data-testid="card-monthly-report">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-chart-3/10 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-chart-3" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Monthly Report</CardTitle>
                    <CardDescription>Generate monthly analysis</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => handleGenerateReport('monthly')}
                  disabled={generateReportMutation.isPending}
                  className="w-full"
                  data-testid="button-generate-monthly"
                >
                  Generate Monthly Report
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Reports History */}
          <Card>
            <CardHeader>
              <CardTitle>Reports History</CardTitle>
              <CardDescription>View and download previously generated reports</CardDescription>
            </CardHeader>
            <CardContent>
              {reportsLoading ? (
                <div className="text-center py-8" data-testid="loading-reports">
                  <div className="text-muted-foreground">Loading reports...</div>
                </div>
              ) : reports.length === 0 ? (
                <div className="text-center py-8" data-testid="empty-reports">
                  <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <div className="text-muted-foreground">No reports generated yet</div>
                  <p className="text-sm text-muted-foreground mt-2">
                    Generate your first report using the options above
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reports.map((report: Report) => (
                    <div 
                      key={report.id} 
                      className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors"
                      data-testid={`report-${report.id}`}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                          <FileText className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-medium" data-testid={`report-title-${report.id}`}>
                            {report.title}
                          </h3>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge 
                              className={getReportTypeColor(report.type)}
                              data-testid={`report-type-${report.id}`}
                            >
                              {report.type}
                            </Badge>
                            <span className="text-sm text-muted-foreground" data-testid={`report-date-${report.id}`}>
                              {new Date(report.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        data-testid={`button-download-${report.id}`}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
