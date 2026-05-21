import { useGetEngagement, useGetEngagementOverview, getGetEngagementQueryKey, getGetEngagementOverviewQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Spinner } from "@/components/ui/spinner";
import { useParams } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { WorkoutsTab } from "@/components/engagement/workouts-tab";
import { MealsTab } from "@/components/engagement/meals-tab";
import { ProgressTab } from "@/components/engagement/progress-tab";
import { MessagesTab } from "@/components/engagement/messages-tab";
import { CheckinsTab } from "@/components/engagement/checkins-tab";

export default function EngagementDetailPage() {
  const { id } = useParams<{ id: string }>();
  const engagementId = Number(id);

  const { data: engagement, isLoading } = useGetEngagement(engagementId, {
    query: { enabled: !!engagementId, queryKey: getGetEngagementQueryKey(engagementId) }
  });

  const { data: overview } = useGetEngagementOverview(engagementId, {
    query: { enabled: !!engagementId, queryKey: getGetEngagementOverviewQueryKey(engagementId) }
  });

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex justify-center py-12"><Spinner /></div>
      </AppLayout>
    );
  }

  if (!engagement) {
    return (
      <AppLayout>
        <div className="text-center py-24"><h3 className="text-lg font-medium">Engagement not found</h3></div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-bold tracking-tight">Engagement Workspace</h1>
              <Badge variant="outline" className="capitalize">{engagement.status}</Badge>
            </div>
            <p className="text-muted-foreground">
              Started {format(new Date(engagement.startDate), 'MMM d, yyyy')}
            </p>
          </div>
          
          <div className="flex items-center gap-4 bg-white p-3 rounded-lg border border-border shadow-sm">
            {engagement.client && (
              <div className="flex flex-col items-center">
                <span className="text-[10px] uppercase text-muted-foreground font-bold mb-1">Client</span>
                <span className="text-sm font-medium">{engagement.client.name}</span>
              </div>
            )}
            {engagement.trainer && (
              <>
                <div className="w-px h-8 bg-border"></div>
                <div className="flex flex-col items-center">
                  <span className="text-[10px] uppercase text-muted-foreground font-bold mb-1">Trainer</span>
                  <span className="text-sm font-medium">{engagement.trainer.name}</span>
                </div>
              </>
            )}
            {engagement.nutritionist && (
              <>
                <div className="w-px h-8 bg-border"></div>
                <div className="flex flex-col items-center">
                  <span className="text-[10px] uppercase text-muted-foreground font-bold mb-1">Nutritionist</span>
                  <span className="text-sm font-medium">{engagement.nutritionist.name}</span>
                </div>
              </>
            )}
          </div>
        </div>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid grid-cols-3 md:grid-cols-6 mb-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="workouts">Workouts</TabsTrigger>
            <TabsTrigger value="meals">Meals</TabsTrigger>
            <TabsTrigger value="progress">Progress</TabsTrigger>
            <TabsTrigger value="messages">Messages</TabsTrigger>
            <TabsTrigger value="checkins">Check-ins</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Workouts This Week</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {overview?.workoutsCompletedThisWeek || 0} / {overview?.totalWorkoutsThisWeek || 0}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Meals Tracked</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {overview?.mealsLoggedThisWeek || 0} / {overview?.totalMealsThisWeek || 0}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Current Weight</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {overview?.latestWeight ? `${overview.latestWeight} kg` : '--'}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Pending Check-ins</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {overview?.pendingCheckins || 0}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                {overview?.recentActivity && overview.recentActivity.length > 0 ? (
                  <div className="space-y-4">
                    {overview.recentActivity.map((activity) => (
                      <div key={activity.id} className="flex gap-3 text-sm">
                        <div className="w-2 h-2 mt-1.5 rounded-full bg-primary shrink-0"></div>
                        <div>
                          <p className="font-medium">{activity.message}</p>
                          <p className="text-xs text-muted-foreground">{format(new Date(activity.createdAt), 'MMM d, h:mm a')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No recent activity.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="workouts">
            <WorkoutsTab engagementId={engagementId} />
          </TabsContent>

          <TabsContent value="meals">
            <MealsTab engagementId={engagementId} />
          </TabsContent>

          <TabsContent value="progress">
            <ProgressTab engagementId={engagementId} />
          </TabsContent>

          <TabsContent value="messages">
            <MessagesTab engagementId={engagementId} />
          </TabsContent>

          <TabsContent value="checkins">
            <CheckinsTab engagementId={engagementId} />
          </TabsContent>

        </Tabs>
      </div>
    </AppLayout>
  );
}