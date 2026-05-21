import { useListMealPlans, getListMealPlansQueryKey } from "@workspace/api-client-react";
import { Spinner } from "@/components/ui/spinner";

export function MealsTab({ engagementId }: { engagementId: number }) {
  const { data: plans, isLoading } = useListMealPlans(engagementId, {
    query: { enabled: !!engagementId, queryKey: getListMealPlansQueryKey(engagementId) }
  });

  if (isLoading) return <div className="py-12 flex justify-center"><Spinner /></div>;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Meal Plans</h2>
      {plans && plans.length > 0 ? (
        <div className="grid gap-4">
          {plans.map(plan => (
            <div key={plan.id} className="p-4 bg-white border border-border rounded-lg shadow-sm">
              <h3 className="font-semibold">Week {plan.weekNumber}</h3>
              <p className="text-sm text-muted-foreground">{plan.dailyCalories} kcal / day</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground text-center py-12">No meal plans available yet.</p>
      )}
    </div>
  );
}
