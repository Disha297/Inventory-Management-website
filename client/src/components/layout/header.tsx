import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bell, Search, Plus } from "lucide-react";

interface HeaderProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export default function Header({ title, description, action }: HeaderProps) {
  return (
    <header className="bg-card border-b border-border px-6 py-4" data-testid="header">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div>
            <h2 className="text-2xl font-semibold" data-testid="header-title">
              {title}
            </h2>
            <p className="text-muted-foreground" data-testid="header-description">
              {description}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Input 
              type="search" 
              placeholder="Search inventory..." 
              className="w-80 pl-10 pr-4 py-2"
              data-testid="input-search"
            />
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
          </div>
          
          <Button 
            variant="ghost" 
            size="sm" 
            className="relative"
            data-testid="button-notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-destructive rounded-full text-xs text-destructive-foreground flex items-center justify-center">
              3
            </span>
          </Button>
          
          {action || (
            <Button 
              className="flex items-center space-x-2"
              data-testid="button-default-action"
            >
              <Plus className="w-4 h-4" />
              <span>Add Item</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
