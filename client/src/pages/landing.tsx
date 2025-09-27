import React from 'react'; 
import { Link } from 'react-router-dom'; 
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Package, 
  BarChart3, 
  Bell, 
  Brain, 
  FileText, 
  Shield,
  Users,
  Zap
} from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-8">
              <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-primary-foreground" />
              </div>
              <h1 className="text-3xl font-bold">EduInventory Pro</h1>
            </div>
            
            <h2 className="text-5xl font-bold text-foreground mb-6">
              AI-Powered Inventory Management
              <span className="block text-primary">for Educators</span>
            </h2>
            
            <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              Streamline your educational supplies management with real-time tracking, 
              predictive analytics, and automated reporting. Perfect for schools, 
              training centers, and educational organizations.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/dashboard">
              <Button>
                Get Started
              </Button>
            </Link>
              <Button 
                variant="outline" 
                size="lg"
                className="text-lg px-8 py-3"
                data-testid="button-learn-more"
              >
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center mb-16">
          <h3 className="text-3xl font-bold text-foreground mb-4">
            Everything You Need to Manage Educational Inventory
          </h3>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Comprehensive tools designed specifically for educational institutions 
            to track supplies, predict needs, and generate insights.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card className="border-border hover:shadow-lg transition-shadow" data-testid="card-real-time-tracking">
            <CardHeader>
              <div className="w-12 h-12 bg-chart-1/10 rounded-lg flex items-center justify-center mb-4">
                <BarChart3 className="w-6 h-6 text-chart-1" />
              </div>
              <CardTitle>Real-Time Tracking</CardTitle>
              <CardDescription>
                Monitor inventory levels across all categories with live updates 
                and instant visibility into stock movements.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow" data-testid="card-ai-predictions">
            <CardHeader>
              <div className="w-12 h-12 bg-chart-2/10 rounded-lg flex items-center justify-center mb-4">
                <Brain className="w-6 h-6 text-chart-2" />
              </div>
              <CardTitle>AI Predictions</CardTitle>
              <CardDescription>
                Leverage OpenAI-powered analytics to predict inventory needs, 
                optimize ordering, and prevent stockouts.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow" data-testid="card-automated-alerts">
            <CardHeader>
              <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center mb-4">
                <Bell className="w-6 h-6 text-chart-3" />
              </div>
              <CardTitle>Smart Alerts</CardTitle>
              <CardDescription>
                Customizable threshold-based notifications ensure you never run 
                out of essential educational supplies.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow" data-testid="card-automated-reports">
            <CardHeader>
              <div className="w-12 h-12 bg-chart-4/10 rounded-lg flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-chart-4" />
              </div>
              <CardTitle>Automated Reports</CardTitle>
              <CardDescription>
                Generate comprehensive progress reports and analytics to track 
                usage patterns and optimize your inventory strategy.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow" data-testid="card-user-management">
            <CardHeader>
              <div className="w-12 h-12 bg-chart-5/10 rounded-lg flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-chart-5" />
              </div>
              <CardTitle>User Management</CardTitle>
              <CardDescription>
                Role-based access control with owner and staff permissions 
                to maintain security and accountability.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow" data-testid="card-data-privacy">
            <CardHeader>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <CardTitle>Privacy Controls</CardTitle>
              <CardDescription>
                Enterprise-grade security with comprehensive data handling 
                and privacy controls for educational compliance.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-accent/50 border-t border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
            <Zap className="w-8 h-8 text-primary-foreground" />
          </div>
          <h3 className="text-3xl font-bold text-foreground mb-4">
            Ready to Transform Your Inventory Management?
          </h3>
          <p className="text-lg text-muted-foreground mb-8">
            Join educational institutions already using EduInventory Pro to 
            streamline their supply management and reduce waste.
          </p>
          <Button 
            size="lg" 
            onClick={handleLogin}
            className="text-lg px-8 py-3"
            data-testid="button-get-started-cta"
          >
            Get Started Today
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-border bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Package className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-semibold">EduInventory Pro</span>
          </div>
          <p className="text-center text-muted-foreground mt-4">
            © 2025 EduInventory Pro. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
