import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";

const priorityConfig = {
  high: { label: "Alta", color: "bg-red-100 border-red-300", textColor: "text-red-700", dot: "bg-red-500" },
  medium: { label: "Media", color: "bg-yellow-100 border-yellow-300", textColor: "text-yellow-700", dot: "bg-yellow-500" },
  low: { label: "Baja", color: "bg-blue-100 border-blue-300", textColor: "text-blue-700", dot: "bg-blue-400" },
};

const alertTypeLabel: Record<string, string> = {
  vaccination_due: "💉 Vacuna pendiente",
  deworming_due: "🔬 Desparasitación pendiente",
  estrus_expected: "🔄 Celo esperado",
  delivery_expected: "🐣 Parto esperado",
  custom: "📌 Personalizado",
};

export default function AlertasScreen() {
  const { user } = useAuth();
  const utils = trpc.useUtils();

  const { data: alerts = [], isLoading } = trpc.alerts.list.useQuery(undefined, {
    enabled: !!user,
  });

  const markRead = trpc.alerts.markRead.useMutation({
    onSuccess: () => utils.alerts.list.invalidate(),
  });

  const unread = (alerts as any[]).filter((a) => !a.isRead);
  const read = (alerts as any[]).filter((a) => a.isRead);

  return (
    <ScreenContainer className="p-4">
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-2xl font-bold text-foreground">Alertas</Text>
        {unread.length > 0 && (
          <View className="bg-red-500 rounded-full px-2.5 py-0.5">
            <Text className="text-white text-xs font-bold">{unread.length}</Text>
          </View>
        )}
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
        </View>
      ) : !alerts.length ? (
        <View className="flex-1 items-center justify-center gap-3">
          <Text className="text-4xl">🔔</Text>
          <Text className="text-foreground font-semibold text-lg">Sin alertas</Text>
          <Text className="text-muted text-sm text-center">
            Las alertas se generan automáticamente según vacunaciones, partos y ciclos.
          </Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {unread.length > 0 && (
            <>
              <Text className="text-sm font-semibold text-foreground mb-2 uppercase tracking-wide">
                Sin leer ({unread.length})
              </Text>
              {unread.map((alert: any) => {
                const p = priorityConfig[alert.priority as keyof typeof priorityConfig];
                return (
                  <View
                    key={alert.id}
                    className={`border rounded-xl p-4 mb-3 ${p.color}`}
                  >
                    <View className="flex-row justify-between items-start mb-1">
                      <View className="flex-1">
                        <Text className="text-foreground font-semibold text-sm">
                          {alertTypeLabel[alert.alertType] ?? alert.alertType}
                        </Text>
                        <Text className="text-foreground text-sm mt-0.5">{alert.message}</Text>
                        <Text className="text-muted text-xs mt-1">{alert.alertDate}</Text>
                      </View>
                      <View className="ml-2 items-end gap-1">
                        <View className={`w-2.5 h-2.5 rounded-full ${p.dot}`} />
                        <Text className={`text-xs font-medium ${p.textColor}`}>{p.label}</Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      onPress={() => markRead.mutate({ id: alert.id })}
                      className="mt-2 self-start bg-white/60 px-3 py-1 rounded-full"
                    >
                      <Text className="text-xs font-medium text-foreground">Marcar como leída</Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </>
          )}

          {read.length > 0 && (
            <>
              <Text className="text-sm font-semibold text-muted mb-2 uppercase tracking-wide mt-4">
                Leídas ({read.length})
              </Text>
              {read.map((alert: any) => (
                <View key={alert.id} className="bg-surface border border-border rounded-xl p-4 mb-3 opacity-60">
                  <Text className="text-foreground text-sm font-medium">
                    {alertTypeLabel[alert.alertType] ?? alert.alertType}
                  </Text>
                  <Text className="text-muted text-sm mt-0.5">{alert.message}</Text>
                  <Text className="text-muted text-xs mt-1">{alert.alertDate}</Text>
                </View>
              ))}
            </>
          )}
        </ScrollView>
      )}
    </ScreenContainer>
  );
}
