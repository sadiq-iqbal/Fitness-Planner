import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useCreatePost } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { toast } from "sonner";

const postSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  budgetMin: z.coerce.number().min(1, "Minimum budget is required"),
  budgetMax: z.coerce.number().min(1, "Maximum budget is required"),
  durationWeeks: z.coerce.number().min(1, "Duration is required"),
  needsTrainer: z.boolean().default(false),
  needsNutritionist: z.boolean().default(false),
  tags: z.string().optional(),
}).refine((data) => data.needsTrainer || data.needsNutritionist, {
  message: "You must select at least one professional type (Trainer or Nutritionist)",
  path: ["needsTrainer"],
});

type PostFormValues = z.infer<typeof postSchema>;

export default function NewPostPage() {
  const [, setLocation] = useLocation();
  const createPost = useCreatePost();
  
  const form = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      title: "",
      description: "",
      needsTrainer: false,
      needsNutritionist: false,
      tags: "",
    },
  });

  const onSubmit = (data: PostFormValues) => {
    const tagsArray = data.tags ? data.tags.split(",").map(t => t.trim()).filter(Boolean) : [];
    
    createPost.mutate({
      data: {
        title: data.title,
        description: data.description,
        budgetMin: data.budgetMin,
        budgetMax: data.budgetMax,
        durationWeeks: data.durationWeeks,
        needsTrainer: data.needsTrainer,
        needsNutritionist: data.needsNutritionist,
        tags: tagsArray,
        visibility: "public"
      }
    }, {
      onSuccess: (post) => {
        toast.success("Post created successfully!");
        setLocation(`/posts/${post.id}`);
      },
      onError: () => {
        toast.error("Failed to create post. Please try again.");
      }
    });
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight mb-8">Post a Goal</h1>
        
        <Card>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardContent className="space-y-6 pt-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Marathon Prep - Need Trainer and Nutritionist" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe your current fitness level, specific goals, any injuries or dietary restrictions..." 
                          className="min-h-[150px]"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="space-y-3">
                  <Label>Who do you need?</Label>
                  <div className="flex gap-6">
                    <FormField
                      control={form.control}
                      name="needsTrainer"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Personal Trainer</FormLabel>
                          </div>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="needsNutritionist"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Nutritionist</FormLabel>
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>
                  {form.formState.errors.needsTrainer && (
                    <p className="text-sm font-medium text-destructive">{form.formState.errors.needsTrainer.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="budgetMin"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Min Budget ($)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="500" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="budgetMax"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Max Budget ($)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="1000" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="durationWeeks"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Duration (Weeks)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="12" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="tags"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tags (comma separated)</FormLabel>
                        <FormControl>
                          <Input placeholder="weight loss, marathon, vegan" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-between border-t border-border pt-6">
                <Button type="button" variant="outline" onClick={() => setLocation("/dashboard")}>Cancel</Button>
                <Button type="submit" disabled={createPost.isPending}>
                  {createPost.isPending ? "Posting..." : "Post Goal"}
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>
      </div>
    </AppLayout>
  );
}