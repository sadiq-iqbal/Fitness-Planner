import { useListProgressEntries, getListProgressEntriesQueryKey } from "@workspace/api-client-react";
import { Spinner } from "@/components/ui/spinner";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { format } from "date-fns";

export function ProgressTab({ engagementId }: { engagementId: number }) {
  const { data: entries, isLoading } = useListProgressEntries(engagementId, {
    query: { enabled: !!engagementId, queryKey: getListProgressEntriesQueryKey(engagementId) }
  });

  if (isLoading) return <div className="py-12 flex justify-center"><Spinner /></div>;

  const chartData = entries?.map(entry => ({
    date: format(new Date(entry.loggedAt), 'MMM d'),
    weight: entry.weightKg,
    energy: entry.energyLevel,
    sleep: entry.sleepQuality,
    mood: entry.mood,
  })) ?? [];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Progress Charts</h2>

      {entries && entries.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">Weight Over Time (kg)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} domain={['dataMin - 5', 'dataMax + 5']} />
                    <Tooltip />
                    <Line type="monotone" dataKey="weight" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">Wellness Metrics (1-5)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} domain={[0, 5]} />
                    <Tooltip />
                    <Bar dataKey="energy" name="Energy" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="sleep" name="Sleep" fill="hsl(var(--muted-foreground))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardContent className="py-16 text-center">
            <h3 className="text-lg font-medium">No progress data yet</h3>
            <p className="text-muted-foreground mt-2">Log your weight and wellness metrics to see charts here.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
