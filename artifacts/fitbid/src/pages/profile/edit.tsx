import { useState } from "react";
import { useGetMe, useGetMyClientProfile, useGetMyProfessionalProfile, useUpsertClientProfile, useUpsertProfessionalProfile, getGetMyClientProfileQueryKey, getGetMyProfessionalProfileQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export default function EditProfilePage() {
  const queryClient = useQueryClient();
  const { data: user, isLoading: isUserLoading } = useGetMe({ query: { queryKey: ["/api/users/me"] } });
  
  const isClient = user?.role === "client";
  
  const { data: clientProfile, isLoading: isClientLoading } = useGetMyClientProfile({
    query: { enabled: isClient, queryKey: getGetMyClientProfileQueryKey() }
  });
  
  const { data: proProfile, isLoading: isProLoading } = useGetMyProfessionalProfile({
    query: { enabled: !isClient && !!user, queryKey: getGetMyProfessionalProfileQueryKey() }
  });

  const upsertClient = useUpsertClientProfile();
  const upsertPro = useUpsertProfessionalProfile();

  const [clientData, setClientData] = useState({
    age: clientProfile?.age || "",
    gender: clientProfile?.gender || "",
    heightCm: clientProfile?.heightCm || "",
    weightKg: clientProfile?.weightKg || "",
    activityLevel: clientProfile?.activityLevel || "moderately_active",
  });

  const [proData, setProData] = useState({
    specialty: proProfile?.specialty || "",
    bio: proProfile?.bio || "",
    yearsExperience: proProfile?.yearsExperience || "",
    availabilityStatus: proProfile?.availabilityStatus || "open",
  });

  if (isUserLoading || isClientLoading || isProLoading) {
    return (
      <AppLayout>
        <div className="flex justify-center py-12"><Spinner /></div>
      </AppLayout>
    );
  }

  const handleClientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    upsertClient.mutate({
      data: {
        age: clientData.age ? Number(clientData.age) : undefined,
        gender: clientData.gender,
        heightCm: clientData.heightCm ? Number(clientData.heightCm) : undefined,
        weightKg: clientData.weightKg ? Number(clientData.weightKg) : undefined,
        activityLevel: clientData.activityLevel as any,
      }
    }, {
      onSuccess: () => {
        toast.success("Profile updated");
        queryClient.invalidateQueries({ queryKey: getGetMyClientProfileQueryKey() });
      }
    });
  };

  const handleProSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    upsertPro.mutate({
      data: {
        specialty: proData.specialty,
        bio: proData.bio,
        yearsExperience: proData.yearsExperience ? Number(proData.yearsExperience) : undefined,
        availabilityStatus: proData.availabilityStatus as any,
      }
    }, {
      onSuccess: () => {
        toast.success("Profile updated");
        queryClient.invalidateQueries({ queryKey: getGetMyProfessionalProfileQueryKey() });
      }
    });
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-8">
        <h1 className="text-3xl font-bold tracking-tight">Edit Profile</h1>
        
        {isClient ? (
          <Card>
            <form onSubmit={handleClientSubmit}>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Age</Label>
                    <Input type="number" value={clientData.age} onChange={e => setClientData({...clientData, age: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Gender</Label>
                    <Input value={clientData.gender} onChange={e => setClientData({...clientData, gender: e.target.value})} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Height (cm)</Label>
                    <Input type="number" value={clientData.heightCm} onChange={e => setClientData({...clientData, heightCm: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Weight (kg)</Label>
                    <Input type="number" value={clientData.weightKg} onChange={e => setClientData({...clientData, weightKg: e.target.value})} />
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={upsertClient.isPending}>Save Changes</Button>
              </CardFooter>
            </form>
          </Card>
        ) : (
          <Card>
            <form onSubmit={handleProSubmit}>
              <CardHeader>
                <CardTitle>Professional Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Specialty</Label>
                  <Input value={proData.specialty} onChange={e => setProData({...proData, specialty: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Years Experience</Label>
                  <Input type="number" value={proData.yearsExperience} onChange={e => setProData({...proData, yearsExperience: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Bio</Label>
                  <Textarea value={proData.bio} onChange={e => setProData({...proData, bio: e.target.value})} rows={5} />
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={upsertPro.isPending}>Save Changes</Button>
              </CardFooter>
            </form>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}