import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Settings as SettingsIcon, Bell, Shield, Database, Save } from "lucide-react";

export default function Settings() {
  const [thresholds, setThresholds] = useState({
    defaultMinThreshold: '10',
    defaultMaxThreshold: '100',
    lowStockWarning: '15',
  });
  
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    pushNotifications: true,
    dailyReports: false,
    weeklyReports: true,
  });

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

  const saveSettingMutation = useMutation({
    mutationFn: async (data: { key: string; value: string }) => {
      await apiRequest("POST", "/api/settings", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({
        title: "Success",
        description: "Settings saved successfully",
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
        description: "Failed to save settings",
        variant: "destructive",
      });
    },
  });

  const handleSaveThresholds = () => {
    Object.entries(thresholds).forEach(([key, value]) => {
      saveSettingMutation.mutate({ key, value });
    });
  };

  const handleSaveNotifications = () => {
    Object.entries(notifications).forEach(([key, value]) => {
      saveSettingMutation.mutate({ key, value: value.toString() });
    });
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
    <div className="min-h-screen flex bg-background" data-testid="settings-page">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Settings"
          description="Configure your inventory management preferences"
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl space-y-8">
            {/* Inventory Thresholds */}
            <Card data-testid="card-inventory-thresholds">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Database className="w-5 h-5" />
                  <span>Inventory Thresholds</span>
                </CardTitle>
                <CardDescription>
                  Configure default stock levels and warning thresholds for new items
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="defaultMinThreshold">Default Min Threshold</Label>
                    <Input
                      id="defaultMinThreshold"
                      type="number"
                      value={thresholds.defaultMinThreshold}
                      onChange={(e) => setThresholds(prev => ({ ...prev, defaultMinThreshold: e.target.value }))}
                      data-testid="input-default-min-threshold"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="defaultMaxThreshold">Default Max Threshold</Label>
                    <Input
                      id="defaultMaxThreshold"
                      type="number"
                      value={thresholds.defaultMaxThreshold}
                      onChange={(e) => setThresholds(prev => ({ ...prev, defaultMaxThreshold: e.target.value }))}
                      data-testid="input-default-max-threshold"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lowStockWarning">Low Stock Warning Level</Label>
                    <Input
                      id="lowStockWarning"
                      type="number"
                      value={thresholds.lowStockWarning}
                      onChange={(e) => setThresholds(prev => ({ ...prev, lowStockWarning: e.target.value }))}
                      data-testid="input-low-stock-warning"
                    />
                  </div>
                </div>
                <Button 
                  onClick={handleSaveThresholds}
                  disabled={saveSettingMutation.isPending}
                  data-testid="button-save-thresholds"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save Threshold Settings
                </Button>
              </CardContent>
            </Card>

            {/* Notification Preferences */}
            <Card data-testid="card-notification-preferences">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Bell className="w-5 h-5" />
                  <span>Notification Preferences</span>
                </CardTitle>
                <CardDescription>
                  Choose how and when you want to receive notifications
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Email Alerts</Label>
                      <p className="text-sm text-muted-foreground">
                        Receive email notifications for low stock alerts
                      </p>
                    </div>
                    <Switch
                      checked={notifications.emailAlerts}
                      onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, emailAlerts: checked }))}
                      data-testid="switch-email-alerts"
                    />
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Push Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Receive browser push notifications for urgent alerts
                      </p>
                    </div>
                    <Switch
                      checked={notifications.pushNotifications}
                      onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, pushNotifications: checked }))}
                      data-testid="switch-push-notifications"
                    />
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Daily Reports</Label>
                      <p className="text-sm text-muted-foreground">
                        Automatically generate and send daily inventory reports
                      </p>
                    </div>
                    <Switch
                      checked={notifications.dailyReports}
                      onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, dailyReports: checked }))}
                      data-testid="switch-daily-reports"
                    />
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Weekly Reports</Label>
                      <p className="text-sm text-muted-foreground">
                        Automatically generate and send weekly inventory summaries
                      </p>
                    </div>
                    <Switch
                      checked={notifications.weeklyReports}
                      onCheckedChange={(checked) => setNotifications(prev => ({ ...prev, weeklyReports: checked }))}
                      data-testid="switch-weekly-reports"
                    />
                  </div>
                </div>
                
                <Button 
                  onClick={handleSaveNotifications}
                  disabled={saveSettingMutation.isPending}
                  data-testid="button-save-notifications"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save Notification Settings
                </Button>
              </CardContent>
            </Card>

            {/* Privacy & Security */}
            <Card data-testid="card-privacy-security">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="w-5 h-5" />
                  <span>Privacy & Security</span>
                </CardTitle>
                <CardDescription>
                  Manage your data privacy and security settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div className="p-4 border border-border rounded-lg bg-accent/20">
                    <h3 className="font-medium mb-2">Data Retention</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      Your inventory data is securely stored and can be exported at any time. 
                      Reports and transaction history are retained for compliance purposes.
                    </p>
                    <Button variant="outline" size="sm" data-testid="button-export-data">
                      Export My Data
                    </Button>
                  </div>
                  
                  <div className="p-4 border border-border rounded-lg bg-accent/20">
                    <h3 className="font-medium mb-2">Privacy Controls</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      All data is encrypted in transit and at rest. Access logs are maintained 
                      for security auditing. AI analytics use anonymized data patterns.
                    </p>
                    <Button variant="outline" size="sm" data-testid="button-privacy-settings">
                      Review Privacy Policy
                    </Button>
                  </div>
                  
                  <div className="p-4 border border-destructive/20 rounded-lg bg-destructive/5">
                    <h3 className="font-medium mb-2 text-destructive">Account Deletion</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      Permanently delete your account and all associated data. 
                      This action cannot be undone.
                    </p>
                    <Button variant="destructive" size="sm" data-testid="button-delete-account">
                      Delete Account
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
