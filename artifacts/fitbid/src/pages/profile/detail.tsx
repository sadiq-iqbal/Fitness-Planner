import { useGetUserById, useGetProfessionalProfileByUserId, getGetUserByIdQueryKey, getGetProfessionalProfileByUserIdQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { useParams } from "wouter";
import { Star } from "lucide-react";

export default function ProfileDetailPage() {
  const { userId: idStr } = useParams<{ userId: string }>();
  const userId = Number(idStr);

  const { data: user, isLoading: isUserLoading } = useGetUserById(userId, {
    query: { enabled: !!userId, queryKey: getGetUserByIdQueryKey(userId) }
  });

  const { data: profile, isLoading: isProfileLoading } = useGetProfessionalProfileByUserId(userId, {
    query: { enabled: !!userId && user?.role !== "client", queryKey: getGetProfessionalProfileByUserIdQueryKey(userId) }
  });

  if (isUserLoading || isProfileLoading) {
    return (
      <AppLayout>
        <div className="flex justify-center py-12"><Spinner /></div>
      </AppLayout>
    );
  }

  if (!user || user.role === "client") {
    return (
      <AppLayout>
        <div className="text-center py-24"><h3 className="text-lg font-medium">Profile not found or is private</h3></div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <Card>
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row gap-8 items-start">
              <Avatar className="w-32 h-32 border-4 border-muted">
                <AvatarImage src={user.avatarUrl || undefined} />
                <AvatarFallback className="text-4xl">{user.name[0]}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold tracking-tight">{user.name}</h1>
                  {user.isVerified && (
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-100">Verified</Badge>
                  )}
                </div>
                <p className="text-xl text-muted-foreground capitalize mb-4">{profile?.specialty || user.role}</p>
                
                <div className="flex gap-6 mb-6">
                  <div className="flex flex-col">
                    <span className="text-sm text-muted-foreground">Rating</span>
                    <div className="flex items-center gap-1 font-medium">
                      <Star className="w-4 h-4 fill-primary text-primary" />
                      {profile?.avgRating?.toFixed(1) || "New"}
                    </div>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm text-muted-foreground">Experience</span>
                    <span className="font-medium">{profile?.yearsExperience || 0} years</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm text-muted-foreground">Engagements</span>
                    <span className="font-medium">{profile?.totalEngagements || 0}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <Badge variant={profile?.availabilityStatus === "open" ? "default" : "secondary"}>
                      {profile?.availabilityStatus === "open" ? "Available" : "Booked"}
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>About Me</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-muted-foreground leading-relaxed">
                  {profile?.bio || "No biography provided."}
                </p>
              </CardContent>
            </Card>
          </div>
          
          <div className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Certifications</CardTitle>
              </CardHeader>
              <CardContent>
                {profile?.certifications && profile.certifications.length > 0 ? (
                  <ul className="space-y-2">
                    {profile.certifications.map((cert, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Badge variant="outline" className="text-xs bg-muted/50">{cert}</Badge>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">No certifications listed.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}