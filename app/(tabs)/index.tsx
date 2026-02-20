import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "expo-router";

function StatCard({
  emoji,
  label,
  value,
  onPress,
}: {
  emoji: string;
  label: string;
  value: string | number;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="flex-1 bg-surface border border-border rounded-xl p-4 items-center gap-1"
      activeOpacity={onPress ? 0.7 : 1}
    >
      <Text className="text-2xl">{emoji}</Text>
      <Text className="text-xl font-bold text-foreground">{value}</Text>
      <Text className="text-xs text-muted text-center">{label}</Text>
    </TouchableOpacity>
  );
}

function AlertPreviewCard({ alert }: { alert: any }) {
  const priorityColor =
    alert.priority === "high"
      ? "border-red-400 bg-red-50"
      : alert.priority === "medium"
        ? "border-yellow-400 bg-yellow-50"
        : "border-blue-300 bg-blue-50";
  return (
    <View className={`border rounded-xl p-3 mb-2 ${priorityColor}`}>
      <Text className="text-sm font-medium text-foreground">{alert.message}</Text>
      <Text className="text-xs text-muted mt-0.5">{alert.alertDate}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();

  const { data: summary, isLoading: summaryLoading } = trpc.animals.herdSummary.useQuery(
    undefined,
    { enabled: !!user }
  );

  const { data: unreadAlerts = [], isLoading: alertsLoading } =
    trpc.alerts.unread.useQuery(undefined, { enabled: !!user });

  const { data: upcoming = [] } = trpc.alerts.upcoming.useQuery(
    { daysAhead: 7 },
    { enabled: !!user }
  );

  if (!user) {
    return (
      <ScreenContainer className="p-6 items-center justify-center">
        <Text className="text-4xl mb-4">🐄</Text>
        <Text className="text-2xl font-bold text-foreground text-center mb-2">
          Trígamo Zootécnico
        </Text>
        <Text className="text-muted text-center text-sm">
          Inicia sesión para gestionar tu hato ganadero.
        </Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-4">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="mb-6">
          <Text className="text-2xl font-bold text-foreground">
            Hola, {user.name?.split(" ")[0] ?? "Ganadero"}
          </Text>
          <Text className="text-muted text-sm mt-0.5">Panel de control · Trígamo</Text>
        </View>

        <Text className="text-sm font-semibold text-muted uppercase tracking-wide mb-3">
          Resumen del Hato
        </Text>
        {summaryLoading ? (
          <View className="items-center py-6">
            <ActivityIndicator />
          </View>
        ) : (
          <View className="flex-row gap-3 mb-6">
            <StatCard
              emoji="🐄"
              label="Total animales"
              value={summary?.totalAnimals ?? 0}
              onPress={() => router.push("/(tabs)/animales")}
            />
            <StatCard
              emoji="✅"
              label="Activos"
              value={summary?.activeAnimals ?? 0}
              onPress={() => router.push("/(tabs)/animales")}
            />
            <StatCard
              emoji="🔔"
              label="Alertas"
              value={(unreadAlerts as any[]).length}
              onPress={() => router.push("/(tabs)/alertas")}
            />
          </View>
        )}

        {summary?.speciesCount && Object.keys(summary.speciesCount).length > 0 && (
          <View className="bg-surface border border-border rounded-xl p-4 mb-6">
            <Text className="text-sm font-semibold text-foreground mb-3">Por especie</Text>
            {Object.entries(summary.speciesCount).map(([species, count]) => (
              <View key={species} className="flex-row justify-between py-1.5 border-b border-border">
                <Text className="text-foreground text-sm">{species}</Text>
                <Text className="text-muted text-sm font-medium">{count as number}</Text>
              </View>
            ))}
          </View>
        )}

        <Text className="text-sm font-semibold text-muted uppercase tracking-wide mb-3">
          Próximos 7 días
        </Text>
        {alertsLoading ? (
          <ActivityIndicator className="mb-6" />
        ) : !(upcoming as any[]).length ? (
          <View className="bg-surface border border-border rounded-xl p-4 mb-6 items-center">
            <Text className="text-muted text-sm">Sin alertas próximas</Text>
          </View>
        ) : (
          <View className="mb-6">
            {(upcoming as any[]).slice(0, 5).map((a: any) => (
              <AlertPreviewCard key={a.id} alert={a} />
            ))}
            {(upcoming as any[]).length > 5 && (
              <TouchableOpacity onPress={() => router.push("/(tabs)/alertas")}>
                <Text className="text-primary text-sm text-center mt-1">
                  Ver todas ({(upcoming as any[]).length})
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <Text className="text-sm font-semibold text-muted uppercase tracking-wide mb-3">
          Acceso rápido
        </Text>
        <View className="gap-2 mb-4">
          {[
            { emoji: "🐄", label: "Registrar animal", route: "/(tabs)/animales" },
            { emoji: "💉", label: "Registrar vacunación", route: "/(tabs)/salud" },
            { emoji: "🧬", label: "Registrar inseminación", route: "/(tabs)/reproduccion" },
            { emoji: "🌾", label: "Gestionar dietas", route: "/(tabs)/nutricion" },
          ].map(({ emoji, label, route }) => (
            <TouchableOpacity
              key={route}
              onPress={() => router.push(route as any)}
              className="flex-row items-center bg-surface border border-border rounded-xl px-4 py-3 gap-3"
            >
              <Text className="text-xl">{emoji}</Text>
              <Text className="text-foreground font-medium flex-1">{label}</Text>
              <Text className="text-muted">→</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
