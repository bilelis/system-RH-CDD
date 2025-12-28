import { ReactNode, useState } from 'react';
import { User } from '../../App';
import { Button } from '../ui/button';
import { Sheet, SheetContent, SheetTrigger } from '../ui/sheet';
import { 
  Menu, 
  LogOut, 
  Bell, 
  Shield,
  X
} from 'lucide-react';
import { Badge } from '../ui/badge';

interface DashboardLayoutProps {
  user: User;
  onLogout: () => void;
  children: ReactNode;
  sidebarContent: ReactNode;
  accentColor: string;
}

export function DashboardLayout({ 
  user, 
  onLogout, 
  children, 
  sidebarContent,
  accentColor 
}: DashboardLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center space-x-4">
            {/* Mobile menu button */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0">
                <div className="p-4 border-b">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className={`w-8 h-8 ${accentColor} rounded-lg flex items-center justify-center`}>
                        <Shield className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-gray-900">CONGELEM</span>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="p-4">
                  {sidebarContent}
                </div>
              </SheetContent>
            </Sheet>

            {/* Logo - Desktop */}
            <div className="hidden lg:flex items-center space-x-2">
              <div className={`w-8 h-8 ${accentColor} rounded-lg flex items-center justify-center`}>
                <Shield className="w-5 h-5 text-white" />
              </div>
              <span className="text-gray-900">CONGELEM</span>
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center space-x-3">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="w-5 h-5" />
              <Badge 
                className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 text-xs"
                variant="destructive"
              >
                3
              </Badge>
            </Button>

            <div className="hidden sm:flex items-center space-x-3 pl-3 border-l">
              <div className="text-right">
                <div className="text-sm text-gray-900">{user.name}</div>
                <div className="text-xs text-gray-500">{user.email}</div>
              </div>
              <Button variant="ghost" size="icon" onClick={onLogout} title="Déconnexion">
                <LogOut className="w-5 h-5" />
              </Button>
            </div>

            <Button 
              variant="ghost" 
              size="icon" 
              onClick={onLogout} 
              className="sm:hidden"
              title="Déconnexion"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar - Desktop */}
        <aside className="hidden lg:block w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-57px)] sticky top-[57px]">
          <div className="p-4">
            {sidebarContent}
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 p-4 lg:p-6">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
