import { useListEngagements } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Link } from "wouter";
import { format } from "date-fns";

export default function EngagementsPage() {
  const { data: engagements, isLoading } = useListEngagements();

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'active': return 'bg-green-100 text-green-800 border-green-200';
      case 'completed': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'paused': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <AppLayout>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Your Engagements</h1>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : engagements && engagements.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {engagements.map((engagement) => (
            <Card key={engagement.id} className="flex flex-col">
              <CardHeader>
                <div className="flex justify-between items-start gap-4">
                  <CardTitle className="text-xl">Engagement #{engagement.id}</CardTitle>
                  <Badge className={`${getStatusColor(engagement.status)} capitalize shrink-0`} variant="outline">
                    {engagement.status}
                  </Badge>
                </div>
                <CardDescription>
                  Started {format(new Date(engagement.startDate), 'MMM d, yyyy')}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="space-y-4">
                  <div className="flex justify-between py-2 border-b border-border text-sm">
                    <span className="text-muted-foreground">Amount</span>
                    <span className="font-medium">${engagement.totalAmount || 0}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-border text-sm">
                    <span className="text-muted-foreground">Escrow</span>
                    <span className="font-medium capitalize">{engagement.escrowStatus}</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-4 mt-auto">
                <Link href={`/engagements/${engagement.id}`} className="w-full">
                  <Button className="w-full">Open Dashboard</Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-white rounded-xl border border-border">
          <h3 className="text-lg font-medium">No active engagements</h3>
          <p className="text-muted-foreground mt-2">When you hire a professional or get hired, it will appear here.</p>
        </div>
      )}
    </AppLayout>
  );
}