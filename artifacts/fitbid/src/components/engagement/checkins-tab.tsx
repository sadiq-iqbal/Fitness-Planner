import { useListCheckins, getListCheckinsQueryKey } from "@workspace/api-client-react";
import { Spinner } from "@/components/ui/spinner";

export function CheckinsTab({ engagementId }: { engagementId: number }) {
  const { data: checkins, isLoading } = useListCheckins(engagementId, {
    query: { enabled: !!engagementId, queryKey: getListCheckinsQueryKey(engagementId) }
  });

  if (isLoading) return <div className="py-12 flex justify-center"><Spinner /></div>;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Check-ins</h2>
      {checkins && checkins.length > 0 ? (
        <div className="grid gap-4">
          {checkins.map(checkin => (
            <div key={checkin.id} className="p-4 bg-white border border-border rounded-lg shadow-sm">
              <h3 className="font-semibold">Week {checkin.weekNumber}</h3>
              <p className="text-sm mt-2">{checkin.wentWell ?? "No details provided."}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground text-center py-12">No check-ins yet.</p>
      )}
    </div>
  );
}
