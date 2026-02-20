import { useState } from "react";
import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  TextInput,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";

type NutrTab = "diets" | "feedIntakes" | "forageQuality" | "bodyCondition";

function AddDietModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const utils = trpc.useUtils();
  const create = trpc.nutrition.diets.create.useMutation({
    onSuccess: () => {
      utils.nutrition.diets.list.invalidate();
      onClose();
    },
  });
  const [form, setForm] = useState({
    dietName: "",
    species: "",
    productiveCategory: "",
    continentAdaptation: "South_America" as "Africa" | "South_America" | "Asia" | "Europe" | "Oceania",
    totalDailyIntake: "",
    notes: "",
  });

  const continents = [
    ["Africa", "Africa"],
    ["South_America", "S. América"],
    ["Asia", "Asia"],
    ["Europe", "Europa"],
    ["Oceania", "Oceanía"],
  ] as const;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View className="flex-1 bg-background p-6">
        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-xl font-bold text-foreground">Nueva Dieta</Text>
          <TouchableOpacity onPress={onClose}>
            <Text className="text-primary">Cancelar</Text>
          </TouchableOpacity>
        </View>
        <ScrollView>
          {[
            { label: "Nombre de la dieta *", key: "dietName", placeholder: "Ej. Dieta lactación alta" },
            { label: "Especie *", key: "species", placeholder: "Ej. Bos taurus" },
            { label: "Categoría productiva *", key: "productiveCategory", placeholder: "Ej. dairy" },
            { label: "Ingesta diaria total (kg) *", key: "totalDailyIntake", placeholder: "Ej. 25.5" },
            { label: "Notas", key: "notes", placeholder: "Descripción de ingredientes..." },
          ].map(({ label, key, placeholder }) => (
            <View key={key} className="mb-4">
              <Text className="text-sm font-medium text-foreground mb-1">{label}</Text>
              <TextInput
                className="border border-border rounded-lg px-3 py-2.5 text-foreground bg-surface"
                placeholder={placeholder}
                placeholderTextColor="#9ca3af"
                value={(form as any)[key]}
                onChangeText={(v) => setForm((f) => ({ ...f, [key]: v }))}
              />
            </View>
          ))}

          <View className="mb-6">
            <Text className="text-sm font-medium text-foreground mb-2">Continente *</Text>
            <View className="flex-row flex-wrap gap-2">
              {continents.map(([val, lbl]) => (
                <TouchableOpacity
                  key={val}
                  onPress={() => setForm((f) => ({ ...f, continentAdaptation: val }))}
                  className={`px-3 py-2 rounded-lg border ${
                    form.continentAdaptation === val
                      ? "bg-primary border-primary"
                      : "bg-surface border-border"
                  }`}
                >
                  <Text
                    className={
                      form.continentAdaptation === val ? "text-background font-medium text-sm" : "text-foreground text-sm"
                    }
                  >
                    {lbl}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>

        <TouchableOpacity
          onPress={() =>
            create.mutate({
              ...form,
              ingredients: [],
              nutritionalContent: {},
            })
          }
          disabled={create.isPending}
          className="bg-primary py-3.5 rounded-xl items-center"
        >
          {create.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-background font-semibold">Guardar Dieta</Text>
          )}
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

export default function NutricionScreen() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<NutrTab>("diets");
  const [showDietModal, setShowDietModal] = useState(false);

  const { data: diets = [], isLoading: dietLoading } = trpc.nutrition.diets.list.useQuery(
    undefined,
    { enabled: !!user && activeTab === "diets" }
  );

  const { data: forageQuality = [], isLoading: forageLoading } =
    trpc.nutrition.forageQuality.list.useQuery(undefined, {
      enabled: !!user && activeTab === "forageQuality",
    });

  const tabs: { key: NutrTab; label: string; emoji: string }[] = [
    { key: "diets", label: "Dietas", emoji: "🌾" },
    { key: "feedIntakes", label: "Consumo", emoji: "📊" },
    { key: "forageQuality", label: "Forraje", emoji: "🌿" },
    { key: "bodyCondition", label: "Condición", emoji: "⚖️" },
  ];

  return (
    <ScreenContainer className="p-4">
      <Text className="text-2xl font-bold text-foreground mb-4">Nutrición</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
        <View className="flex-row gap-2">
          {tabs.map((t) => (
            <TouchableOpacity
              key={t.key}
              onPress={() => setActiveTab(t.key)}
              className={`px-3 py-2 rounded-full border ${
                activeTab === t.key ? "bg-primary border-primary" : "bg-surface border-border"
              }`}
            >
              <Text
                className={
                  activeTab === t.key ? "text-background font-medium text-sm" : "text-foreground text-sm"
                }
              >
                {t.emoji} {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {activeTab === "diets" && (
        <View className="flex-1">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-base font-semibold text-foreground">Dietas</Text>
            <TouchableOpacity
              onPress={() => setShowDietModal(true)}
              className="bg-primary px-3 py-1.5 rounded-lg"
            >
              <Text className="text-background text-sm font-medium">+ Agregar</Text>
            </TouchableOpacity>
          </View>
          {dietLoading ? (
            <ActivityIndicator />
          ) : !diets.length ? (
            <View className="flex-1 items-center justify-center gap-2">
              <Text className="text-3xl">🌾</Text>
              <Text className="text-foreground font-semibold">Sin dietas registradas</Text>
              <Text className="text-muted text-sm text-center">
                Crea dietas adaptadas a tus recursos locales y especie.
              </Text>
            </View>
          ) : (
            <ScrollView>
              {(diets as any[]).map((d) => (
                <View key={d.id} className="bg-surface border border-border rounded-xl p-4 mb-3">
                  <Text className="text-foreground font-semibold">{d.dietName}</Text>
                  <Text className="text-muted text-sm">{d.species} · {d.productiveCategory}</Text>
                  <Text className="text-muted text-sm">
                    Ingesta: {d.totalDailyIntake} kg/día · {d.continentAdaptation}
                  </Text>
                  {d.notes && (
                    <Text className="text-muted text-xs mt-1 italic">{d.notes}</Text>
                  )}
                </View>
              ))}
            </ScrollView>
          )}
          <AddDietModal visible={showDietModal} onClose={() => setShowDietModal(false)} />
        </View>
      )}

      {activeTab === "forageQuality" && (
        <View className="flex-1">
          <Text className="text-base font-semibold text-foreground mb-3">Calidad de Forraje</Text>
          {forageLoading ? (
            <ActivityIndicator />
          ) : !forageQuality.length ? (
            <View className="flex-1 items-center justify-center gap-2">
              <Text className="text-3xl">🌿</Text>
              <Text className="text-muted text-sm">Sin registros de forraje</Text>
            </View>
          ) : (
            <ScrollView>
              {(forageQuality as any[]).map((f) => (
                <View key={f.id} className="bg-surface border border-border rounded-xl p-4 mb-3">
                  <Text className="text-foreground font-semibold">{f.forageType}</Text>
                  <Text className="text-muted text-sm">Cosecha: {f.harvestDate}</Text>
                  <Text className="text-muted text-sm capitalize">
                    Calidad: {f.qualityRating} · {f.storageMethod}
                  </Text>
                  {f.proteinContent && (
                    <Text className="text-muted text-sm">Proteína: {f.proteinContent}%</Text>
                  )}
                </View>
              ))}
            </ScrollView>
          )}
        </View>
      )}

      {(activeTab === "feedIntakes" || activeTab === "bodyCondition") && (
        <View className="flex-1 items-center justify-center gap-2">
          <Text className="text-3xl">{activeTab === "feedIntakes" ? "📊" : "⚖️"}</Text>
          <Text className="text-foreground font-semibold">
            {activeTab === "feedIntakes" ? "Registro de Consumo" : "Condición Corporal"}
          </Text>
          <Text className="text-muted text-sm text-center">
            Selecciona un animal en la pantalla de animales para registrar datos.
          </Text>
        </View>
      )}
    </ScreenContainer>
  );
}
