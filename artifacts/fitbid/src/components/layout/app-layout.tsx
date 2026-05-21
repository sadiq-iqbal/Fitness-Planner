import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useGetMe, useListNotifications } from "@workspace/api-client-react";
import { useClerk } from "@clerk/react";
import { Bell } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { data: user } = useGetMe({
    query: {
      queryKey: ["/api/users/me"]
    }
  });
  
  const { data: notifications } = useListNotifications({
    query: { enabled: !!user, queryKey: ["/api/notifications"] }
  });

  const { signOut } = useClerk();
  const [location] = useLocation();

  if (!user) return <>{children}</>;

  const unreadCount = notifications?.filter(n => !n.read).length || 0;

  const navItems = [
    { href: "/dashboard", label: "Dashboard" },
    ...(user.role === "client" ? [
      { href: "/directory", label: "Directory" },
      { href: "/posts", label: "My Posts" },
    ] : [
      { href: "/posts", label: "Job Board" },
    ]),
    { href: "/engagements", label: "Engagements" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="px-6 h-16 flex items-center border-b border-border bg-white sticky top-0 z-50">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold text-xl tracking-tight text-primary mr-8">
          <img src="/logo.svg" alt="FitBid" className="h-8" />
        </Link>
        <nav className="hidden md:flex items-center gap-6">
          {navItems.map((item) => (
            <Link 
              key={item.href} 
              href={item.href}
              className={`text-sm font-medium transition-colors hover:text-foreground ${location === item.href ? "text-foreground" : "text-muted-foreground"}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-2 w-2 rounded-full bg-destructive"></span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              {notifications && notifications.length > 0 ? (
                notifications.slice(0, 5).map(n => (
                  <DropdownMenuItem key={n.id} className="flex flex-col items-start p-3 cursor-pointer">
                    <span className="font-medium text-sm">{n.message}</span>
                    <span className="text-xs text-muted-foreground">{new Date(n.createdAt).toLocaleDateString()}</span>
                  </DropdownMenuItem>
                ))
              ) : (
                <div className="p-4 text-sm text-center text-muted-foreground">No notifications</div>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="font-medium">{user.name}</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <Link href={`/profile/${user.id}`}>
                <DropdownMenuItem className="cursor-pointer">My Profile</DropdownMenuItem>
              </Link>
              <Link href="/profile/edit">
                <DropdownMenuItem className="cursor-pointer">Edit Profile</DropdownMenuItem>
              </Link>
              <Link href="/settings">
                <DropdownMenuItem className="cursor-pointer">Settings</DropdownMenuItem>
              </Link>
              <DropdownMenuItem className="cursor-pointer text-destructive focus:text-destructive" onClick={() => signOut()}>
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <main className="flex-1 max-w-7xl w-full mx-auto p-6">
        {children}
      </main>
    </div>
  );
}
