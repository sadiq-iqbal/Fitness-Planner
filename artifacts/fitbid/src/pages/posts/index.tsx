import { useListPosts } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Link } from "wouter";

export default function PostsPage() {
  const { data: posts, isLoading } = useListPosts();

  return (
    <AppLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Open Opportunities</h1>
          <p className="text-muted-foreground mt-1">Browse client posts and submit your bids.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : posts && posts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <Card key={post.id} className="flex flex-col">
              <CardHeader>
                <div className="flex justify-between items-start gap-4">
                  <CardTitle className="text-xl line-clamp-2">{post.title}</CardTitle>
                  <Badge variant="outline" className="shrink-0">{post.durationWeeks} weeks</Badge>
                </div>
                <CardDescription className="flex gap-2 flex-wrap mt-2">
                  {post.needsTrainer && <Badge variant="secondary">Trainer</Badge>}
                  {post.needsNutritionist && <Badge variant="secondary">Nutritionist</Badge>}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-muted-foreground line-clamp-3 text-sm">{post.description}</p>
                <div className="flex gap-2 flex-wrap mt-4">
                  {post.tags?.slice(0, 3).map((tag, i) => (
                    <Badge key={i} variant="outline" className="text-xs bg-muted/50">{tag}</Badge>
                  ))}
                  {post.tags && post.tags.length > 3 && (
                    <Badge variant="outline" className="text-xs bg-muted/50">+{post.tags.length - 3}</Badge>
                  )}
                </div>
              </CardContent>
              <CardFooter className="flex justify-between items-center border-t border-border pt-4 mt-auto">
                <div className="flex flex-col">
                  <span className="text-xs text-muted-foreground uppercase font-semibold">Budget</span>
                  <span className="font-medium">${post.budgetMin} - ${post.budgetMax}</span>
                </div>
                <Link href={`/posts/${post.id}`}>
                  <Button size="sm">View Details</Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-white rounded-xl border border-border">
          <h3 className="text-lg font-medium">No open posts found</h3>
          <p className="text-muted-foreground mt-2">Check back later for new opportunities.</p>
        </div>
      )}
    </AppLayout>
  );
}