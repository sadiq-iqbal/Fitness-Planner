import { useListWorkoutPlans, getListWorkoutPlansQueryKey } from "@workspace/api-client-react";
import { Spinner } from "@/components/ui/spinner";

export function WorkoutsTab({ engagementId }: { engagementId: number }) {
  const { data: plans, isLoading } = useListWorkoutPlans(engagementId, {
    query: { enabled: !!engagementId, queryKey: getListWorkoutPlansQueryKey(engagementId) }
  });

  if (isLoading) return <div className="py-12 flex justify-center"><Spinner /></div>;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Workout Plans</h2>
      {plans && plans.length > 0 ? (
        <div className="grid gap-4">
          {plans.map(plan => (
            <div key={plan.id} className="p-4 bg-white border border-border rounded-lg shadow-sm">
              <h3 className="font-semibold">Week {plan.weekNumber}</h3>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground text-center py-12">No workout plans available yet.</p>
      )}
    </div>
  );
}
