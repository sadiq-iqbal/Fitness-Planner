import { useGetMe, useGetDashboardStats } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { RoleSelection } from "@/components/onboarding/role-selection";
import { AppLayout } from "@/components/layout/app-layout";

export default function DashboardPage() {
  const { data: user, isLoading: isUserLoading } = useGetMe({
    query: { queryKey: ["/api/users/me"] }
  });
  
  const { data: stats } = useGetDashboardStats({
    query: { 
      queryKey: ["/api/dashboard/stats"],
      enabled: !!user?.role
    }
  });

  if (isUserLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Spinner className="size-8" />
      </div>
    );
  }

  if (!user) return null;

  if (!user.role) {
    return <RoleSelection />;
  }

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        {user.role === 'client' && (
          <Link href="/posts/new">
            <Button>Post a Goal</Button>
          </Link>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Engagements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.activeEngagements || 0}</div>
          </CardContent>
        </Card>
        {user.role === 'client' ? (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Open Posts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.openPosts || 0}</div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pending Bids</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.openBids || 0}</div>
            </CardContent>
          </Card>
        )}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.completedEngagements || 0}</div>
          </CardContent>
        </Card>
        {user.role !== 'client' && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Earnings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats?.totalEarnings || 0}</div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}