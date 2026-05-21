import { useListProfessionals } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Star } from "lucide-react";
import { Link } from "wouter";

export default function DirectoryPage() {
  const { data: professionals, isLoading } = useListProfessionals();

  return (
    <AppLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Professional Directory</h1>
          <p className="text-muted-foreground mt-1">Find the perfect trainer or nutritionist for your goals.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : professionals && professionals.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {professionals.map((pro) => (
            <Card key={pro.userId} className="flex flex-col">
              <CardHeader className="flex flex-row items-start gap-4 pb-4">
                <Avatar className="w-16 h-16 border-2 border-primary/10">
                  <AvatarImage src={pro.avatarUrl || undefined} />
                  <AvatarFallback>{pro.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="font-bold text-lg">{pro.name}</h3>
                  <p className="text-sm text-muted-foreground capitalize">{pro.specialty}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Star className="w-4 h-4 fill-primary text-primary" />
                    <span className="text-sm font-medium">{pro.avgRating ? pro.avgRating.toFixed(1) : "New"}</span>
                    <span className="text-xs text-muted-foreground ml-1">({pro.totalEngagements} engagements)</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {pro.bio || "No biography provided."}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge variant="outline">{pro.yearsExperience || 0} YOE</Badge>
                  <Badge variant={pro.availabilityStatus === "open" ? "default" : "secondary"}>
                    {pro.availabilityStatus === "open" ? "Open to Bids" : "Fully Booked"}
                  </Badge>
                </div>
              </CardContent>
              <CardFooter className="pt-4 border-t border-border">
                <Link href={`/profile/${pro.userId}`} className="w-full">
                  <Button variant="outline" className="w-full">View Profile</Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-white rounded-xl border border-border">
          <h3 className="text-lg font-medium">No professionals found</h3>
          <p className="text-muted-foreground mt-2">Check back later.</p>
        </div>
      )}
    </AppLayout>
  );
}