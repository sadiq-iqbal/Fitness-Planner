import { useGetMe, useUpdateMe, UserUpdateRole } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { useClerk } from "@clerk/react";
import { useState } from "react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export function RoleSelection() {
  const { signOut } = useClerk();
  const updateMe = useUpdateMe();
  const [selectedRole, setSelectedRole] = useState<UserUpdateRole>(UserUpdateRole.client);

  const handleSubmit = () => {
    updateMe.mutate({ data: { role: selectedRole } }, {
      onSuccess: () => {
        // queryClient cache invalidation or state update
        window.location.reload();
      }
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <Card className="max-w-md w-full">
        <CardHeader>
          <CardTitle>Welcome to FitBid</CardTitle>
          <CardDescription>Select your role to get started.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <RadioGroup value={selectedRole} onValueChange={(v) => setSelectedRole(v as UserUpdateRole)}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value={UserUpdateRole.client} id="role-client" />
              <Label htmlFor="role-client">I am a Client looking for help</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value={UserUpdateRole.trainer} id="role-trainer" />
              <Label htmlFor="role-trainer">I am a Fitness Trainer</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value={UserUpdateRole.nutritionist} id="role-nutritionist" />
              <Label htmlFor="role-nutritionist">I am a Nutritionist</Label>
            </div>
          </RadioGroup>
          <div className="flex gap-4">
            <Button onClick={handleSubmit} className="flex-1" disabled={updateMe.isPending}>
              {updateMe.isPending ? "Saving..." : "Continue"}
            </Button>
            <Button onClick={() => signOut()} variant="outline">Sign out</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
