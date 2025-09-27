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
import { Bell, AlertTriangle, Info, CheckCircle, XCircle, Check } from "lucide-react";
import type { Notification } from "@shared/schema";

export default function Notifications() {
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

  const { data: notifications = [], isLoading: notificationsLoading } = useQuery({
    queryKey: ["/api/notifications"],
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("PUT", `/api/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      toast({
        title: "Success",
        description: "Notification marked as read",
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
        description: "Failed to mark notification as read",
        variant: "destructive",
      });
    },
  });

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-chart-3" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-destructive" />;
      case 'success':
        return <CheckCircle className="w-5 h-5 text-chart-2" />;
      default:
        return <Info className="w-5 h-5 text-chart-1" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'warning':
        return 'bg-chart-3/10 text-chart-3';
      case 'error':
        return 'bg-destructive/10 text-destructive';
      case 'success':
        return 'bg-chart-2/10 text-chart-2';
      default:
        return 'bg-chart-1/10 text-chart-1';
    }
  };

  const unreadCount = notifications.filter((n: Notification) => !n.isRead).length;
  const totalCount = notifications.length;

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
    <div className="min-h-screen flex bg-background" data-testid="notifications-page">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          title="Notifications"
          description="Stay updated with inventory alerts and system messages"
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          {/* Notification Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="border-border" data-testid="card-total-notifications">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Notifications</CardTitle>
                <Bell className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-total-notifications">
                  {totalCount}
                </div>
                <p className="text-xs text-muted-foreground">
                  All time notifications
                </p>
              </CardContent>
            </Card>

            <Card className="border-border" data-testid="card-unread-notifications">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Unread</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-destructive" data-testid="text-unread-notifications">
                  {unreadCount}
                </div>
                <p className="text-xs text-muted-foreground">
                  Require attention
                </p>
              </CardContent>
            </Card>

            <Card className="border-border" data-testid="card-read-notifications">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Read</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-chart-2" data-testid="text-read-notifications">
                  {totalCount - unreadCount}
                </div>
                <p className="text-xs text-muted-foreground">
                  Completed
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Notifications List */}
          <Card>
            <CardHeader>
              <CardTitle>All Notifications</CardTitle>
              <CardDescription>
                Recent alerts and system messages
              </CardDescription>
            </CardHeader>
            <CardContent>
              {notificationsLoading ? (
                <div className="text-center py-8" data-testid="loading-notifications">
                  <div className="text-muted-foreground">Loading notifications...</div>
                </div>
              ) : notifications.length === 0 ? (
                <div className="text-center py-8" data-testid="empty-notifications">
                  <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <div className="text-muted-foreground">No notifications yet</div>
                  <p className="text-sm text-muted-foreground mt-2">
                    You'll receive notifications about inventory changes and alerts here
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {notifications.map((notification: Notification) => (
                    <div 
                      key={notification.id}
                      className={`p-4 border rounded-lg transition-colors ${
                        notification.isRead ? 'border-border bg-card' : 'border-primary/20 bg-accent/50'
                      }`}
                      data-testid={`notification-${notification.id}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          <div className="mt-1">
                            {getNotificationIcon(notification.type)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <h3 className="font-medium" data-testid={`notification-title-${notification.id}`}>
                                {notification.title}
                              </h3>
                              <Badge 
                                className={getNotificationColor(notification.type)}
                                data-testid={`notification-type-${notification.id}`}
                              >
                                {notification.type}
                              </Badge>
                              {!notification.isRead && (
                                <Badge 
                                  variant="destructive"
                                  data-testid={`notification-unread-${notification.id}`}
                                >
                                  New
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground mb-2" data-testid={`notification-message-${notification.id}`}>
                              {notification.message}
                            </p>
                            <p className="text-xs text-muted-foreground" data-testid={`notification-date-${notification.id}`}>
                              {new Date(notification.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        {!notification.isRead && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => markAsReadMutation.mutate(notification.id)}
                            disabled={markAsReadMutation.isPending}
                            data-testid={`button-mark-read-${notification.id}`}
                          >
                            <Check className="w-4 h-4 mr-2" />
                            Mark as Read
                          </Button>
                        )}
                      </div>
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
