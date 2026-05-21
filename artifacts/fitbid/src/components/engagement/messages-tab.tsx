import { useState } from "react";
import { useGetEngagementMessages, useSendMessage, getGetEngagementMessagesQueryKey } from "@workspace/api-client-react";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Send } from "lucide-react";

export function MessagesTab({ engagementId }: { engagementId: number }) {
  const queryClient = useQueryClient();
  const [content, setContent] = useState("");
  
  const { data: messages, isLoading } = useGetEngagementMessages(engagementId, {
    query: { enabled: !!engagementId, queryKey: getGetEngagementMessagesQueryKey(engagementId) }
  });

  const sendMessage = useSendMessage();

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    sendMessage.mutate({
      engagementId,
      data: { content: content.trim() }
    }, {
      onSuccess: () => {
        setContent("");
        queryClient.invalidateQueries({ queryKey: getGetEngagementMessagesQueryKey(engagementId) });
      },
      onError: () => toast.error("Failed to send message")
    });
  };

  if (isLoading) return <div className="py-12 flex justify-center"><Spinner /></div>;

  return (
    <div className="space-y-6 flex flex-col h-[600px]">
      <h2 className="text-xl font-bold">Messages</h2>
      
      <div className="flex-1 overflow-y-auto p-4 bg-white border border-border rounded-t-lg shadow-sm">
        {messages && messages.length > 0 ? (
          <div className="space-y-4">
            {messages.map(msg => (
              <div key={msg.id} className="p-3 bg-muted/50 rounded-lg max-w-[80%] w-fit">
                <p className="text-xs font-semibold text-muted-foreground mb-1">{msg.sender?.name}</p>
                <p className="text-sm">{msg.content}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-12">No messages yet. Start the conversation!</p>
        )}
      </div>
      
      <form onSubmit={handleSend} className="flex gap-2 p-4 bg-white border-x border-b border-border rounded-b-lg shadow-sm">
        <Input 
          value={content} 
          onChange={e => setContent(e.target.value)} 
          placeholder="Type a message..." 
          className="flex-1"
        />
        <Button type="submit" disabled={sendMessage.isPending || !content.trim()}>
          <Send className="w-4 h-4 mr-2" />
          Send
        </Button>
      </form>
    </div>
  );
}