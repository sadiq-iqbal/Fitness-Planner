import { useState } from "react";
import { useGetPost, useListBidsForPost, useAcceptBid, useCreateBid, useGetMe, getGetPostQueryKey, getListBidsForPostQueryKey } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useParams, Link } from "wouter";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export default function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const postId = Number(id);
  const queryClient = useQueryClient();

  const { data: me } = useGetMe({ query: { queryKey: ["/api/users/me"] } });
  
  const { data: post, isLoading: isPostLoading } = useGetPost(postId, {
    query: { enabled: !!postId, queryKey: getGetPostQueryKey(postId) }
  });

  const { data: bids, isLoading: isBidsLoading } = useListBidsForPost(postId, {
    query: { enabled: !!postId, queryKey: getListBidsForPostQueryKey(postId) }
  });

  const acceptBid = useAcceptBid();
  const createBid = useCreateBid();

  const [isBidOpen, setIsBidOpen] = useState(false);
  const [bidForm, setBidForm] = useState({
    price: "",
    estimatedWeeks: "",
    proposalText: "",
    introOffer: ""
  });

  const handleAcceptBid = (bidId: number) => {
    acceptBid.mutate({ bidId }, {
      onSuccess: () => {
        toast.success("Bid accepted successfully!");
        queryClient.invalidateQueries({ queryKey: getGetPostQueryKey(postId) });
        queryClient.invalidateQueries({ queryKey: getListBidsForPostQueryKey(postId) });
      },
      onError: () => {
        toast.error("Failed to accept bid.");
      }
    });
  };

  const handleSubmitBid = () => {
    createBid.mutate({
      postId,
      data: {
        ...bidForm,
        price: Number(bidForm.price),
        estimatedWeeks: Number(bidForm.estimatedWeeks)
      }
    }, {
      onSuccess: () => {
        toast.success("Bid submitted!");
        setIsBidOpen(false);
        queryClient.invalidateQueries({ queryKey: getListBidsForPostQueryKey(postId) });
      },
      onError: () => toast.error("Failed to submit bid")
    });
  };

  const isClient = me?.role === "client";
  const isOwner = isClient && post?.clientId === me?.id;
  const hasBid = bids?.some(b => b.professionalId === me?.id);

  if (isPostLoading) {
    return (
      <AppLayout>
        <div className="flex justify-center py-12"><Spinner /></div>
      </AppLayout>
    );
  }

  if (!post) {
    return (
      <AppLayout>
        <div className="text-center py-24"><h3 className="text-lg font-medium">Post not found</h3></div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex justify-between items-start gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold tracking-tight">{post.title}</h1>
              <Badge variant="outline" className="capitalize">{post.status}</Badge>
            </div>
            <div className="flex gap-2 text-sm text-muted-foreground">
              <span>Posted by {post.client?.name || "Unknown"}</span>
              <span>•</span>
              <span>{post.durationWeeks} weeks</span>
              <span>•</span>
              <span>Budget: ${post.budgetMin} - ${post.budgetMax}</span>
            </div>
          </div>
          {!isClient && post.status === "open" && !hasBid && (
            <Dialog open={isBidOpen} onOpenChange={setIsBidOpen}>
              <DialogTrigger asChild>
                <Button>Submit Bid</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Submit Proposal</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Price ($)</Label>
                      <Input type="number" value={bidForm.price} onChange={e => setBidForm({...bidForm, price: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label>Estimated Weeks</Label>
                      <Input type="number" value={bidForm.estimatedWeeks} onChange={e => setBidForm({...bidForm, estimatedWeeks: e.target.value})} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Intro Offer (Optional)</Label>
                    <Input placeholder="e.g. First week free" value={bidForm.introOffer} onChange={e => setBidForm({...bidForm, introOffer: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Proposal</Label>
                    <Textarea rows={5} value={bidForm.proposalText} onChange={e => setBidForm({...bidForm, proposalText: e.target.value})} />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsBidOpen(false)}>Cancel</Button>
                  <Button onClick={handleSubmitBid} disabled={createBid.isPending}>Submit</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
          {!isClient && hasBid && (
            <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-0">Proposal Submitted</Badge>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-muted-foreground">{post.description}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {post.needsTrainer && <Badge>Needs Trainer</Badge>}
              {post.needsNutritionist && <Badge>Needs Nutritionist</Badge>}
              {post.tags?.map((tag) => (
                <Badge key={tag} variant="secondary">{tag}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <div>
          <h2 className="text-2xl font-bold tracking-tight mb-4">Proposals ({post.bidCount || 0})</h2>
          
          {isBidsLoading ? (
            <div className="flex justify-center py-12"><Spinner /></div>
          ) : bids && bids.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {bids.map((bid) => (
                <Card key={bid.id} className="flex flex-col">
                  <CardHeader className="pb-3 border-b border-border">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={bid.professional?.avatarUrl || undefined} />
                          <AvatarFallback>{bid.professional?.name?.[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{bid.professional?.name}</div>
                          <div className="text-xs text-muted-foreground">{bid.professional?.specialty}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-lg">${bid.price}</div>
                        <div className="text-xs text-muted-foreground">{bid.estimatedWeeks} wks</div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4 flex-1">
                    <p className="text-sm text-muted-foreground line-clamp-4">{bid.proposalText}</p>
                    {bid.introOffer && (
                      <div className="mt-3 p-2 bg-primary/5 rounded-md text-xs border border-primary/20">
                        <span className="font-semibold text-primary">Intro Offer:</span> {bid.introOffer}
                      </div>
                    )}
                  </CardContent>
                  <CardFooter className="pt-4 flex flex-col gap-2">
                    <Link href={`/profile/${bid.professionalId}`} className="w-full">
                      <Button variant="outline" className="w-full">View Profile</Button>
                    </Link>
                    {isOwner && post.status === "open" && bid.status === "pending" && (
                      <Button 
                        className="w-full" 
                        onClick={() => handleAcceptBid(bid.id)}
                        disabled={acceptBid.isPending}
                      >
                        Accept Proposal
                      </Button>
                    )}
                    {bid.status === "accepted" && (
                      <Badge className="w-full justify-center bg-green-100 text-green-800 hover:bg-green-100 border-green-200 py-1.5">
                        Accepted
                      </Badge>
                    )}
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">No proposals have been submitted yet.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </AppLayout>
  );
}