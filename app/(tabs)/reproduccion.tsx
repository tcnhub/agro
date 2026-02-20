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

type ReproTab = "estralCycles" | "inseminations" | "pregnancies" | "parturitions";

function AnimalPicker({
  animals,
  selectedId,
  onSelect,
}: {
  animals: any[];
  selectedId: number | null;
  onSelect: (id: number) => void;
}) {
  if (!animals.length)
    return <Text className="text-muted text-sm text-center py-4">Sin animales registrados</Text>;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
      <View className="flex-row gap-2 px-1">
        {animals.map((a: any) => (
          <TouchableOpacity
            key={a.id}
            onPress={() => onSelect(a.id)}
            className={`px-3 py-2 rounded-lg border ${
              selectedId === a.id ? "bg-primary border-primary" : "bg-surface border-border"
            }`}
          >
            <Text
              className={
                selectedId === a.id
                  ? "text-background text-sm font-medium"
                  : "text-foreground text-sm"
              }
            >
              {a.uniqueIdentifier}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

function AddInseminationModal({
  visible,
  animalId,
  onClose,
}: {
  visible: boolean;
  animalId: number;
  onClose: () => void;
}) {
  const utils = trpc.useUtils();
  const create = trpc.reproduction.inseminations.create.useMutation({
    onSuccess: () => {
      utils.reproduction.inseminations.list.invalidate({ animalId });
      onClose();
    },
  });
  const [form, setForm] = useState({
    inseminationDate: new Date().toISOString().split("T")[0],
    inseminationType: "artificial" as "natural" | "artificial" | "embryo_transfer",
    maleIdentifier: "",
    technician: "",
    notes: "",
  });

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View className="flex-1 bg-background p-6">
        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-xl font-bold text-foreground">Nueva Inseminación</Text>
          <TouchableOpacity onPress={onClose}>
            <Text className="text-primary">Cancelar</Text>
          </TouchableOpacity>
        </View>
        <ScrollView>
          {[
            { label: "Fecha *", key: "inseminationDate", placeholder: "YYYY-MM-DD" },
            { label: "ID Macho / Semen", key: "maleIdentifier", placeholder: "Ej. TORO-001" },
            { label: "Técnico", key: "technician", placeholder: "Nombre del inseminador" },
            { label: "Notas", key: "notes", placeholder: "Observaciones..." },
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
            <Text className="text-sm font-medium text-foreground mb-2">Tipo *</Text>
            <View className="gap-2">
              {(
                [
                  ["natural", "Natural"],
                  ["artificial", "Inseminación artificial"],
                  ["embryo_transfer", "Transferencia de embriones"],
                ] as const
              ).map(([val, lbl]) => (
                <TouchableOpacity
                  key={val}
                  onPress={() => setForm((f) => ({ ...f, inseminationType: val }))}
                  className={`py-2.5 px-3 rounded-lg border ${
                    form.inseminationType === val
                      ? "bg-primary border-primary"
                      : "bg-surface border-border"
                  }`}
                >
                  <Text
                    className={
                      form.inseminationType === val ? "text-background font-medium" : "text-foreground"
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
          onPress={() => create.mutate({ ...form, animalId })}
          disabled={create.isPending}
          className="bg-primary py-3.5 rounded-xl items-center"
        >
          {create.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-background font-semibold">Guardar</Text>
          )}
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

export default function ReproduccionScreen() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<ReproTab>("estralCycles");
  const [selectedAnimalId, setSelectedAnimalId] = useState<number | null>(null);
  const [showInsemModal, setShowInsemModal] = useState(false);

  const { data: animals = [] } = trpc.animals.list.useQuery(undefined, { enabled: !!user });

  const { data: estralCycles = [], isLoading: eLoading } =
    trpc.reproduction.estralCycles.list.useQuery(
      { animalId: selectedAnimalId! },
      { enabled: !!selectedAnimalId && activeTab === "estralCycles" }
    );

  const { data: inseminations = [], isLoading: iLoading } =
    trpc.reproduction.inseminations.list.useQuery(
      { animalId: selectedAnimalId! },
      { enabled: !!selectedAnimalId && activeTab === "inseminations" }
    );

  const { data: pregnancies = [], isLoading: pLoading } =
    trpc.reproduction.pregnancies.list.useQuery(
      { animalId: selectedAnimalId! },
      { enabled: !!selectedAnimalId && activeTab === "pregnancies" }
    );

  const tabs: { key: ReproTab; label: string; emoji: string }[] = [
    { key: "estralCycles", label: "Ciclos", emoji: "🔄" },
    { key: "inseminations", label: "Inseminaciones", emoji: "🧬" },
    { key: "pregnancies", label: "Preñeces", emoji: "🤰" },
    { key: "parturitions", label: "Partos", emoji: "🐣" },
  ];

  const pregnancyStatusLabel = (s: string) =>
    ({ confirmed: "Confirmada", suspected: "Sospechada", failed: "Fallida", aborted: "Abortada" }[s] ?? s);

  return (
    <ScreenContainer className="p-4">
      <Text className="text-2xl font-bold text-foreground mb-4">Reproducción</Text>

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

      <Text className="text-sm text-muted mb-2">Animal:</Text>
      <AnimalPicker
        animals={animals as any[]}
        selectedId={selectedAnimalId}
        onSelect={setSelectedAnimalId}
      />

      {activeTab === "estralCycles" && (
        <ScrollView className="flex-1">
          {eLoading ? (
            <ActivityIndicator />
          ) : !estralCycles.length ? (
            <View className="items-center py-8">
              <Text className="text-3xl mb-2">🔄</Text>
              <Text className="text-muted text-sm">
                {selectedAnimalId ? "Sin ciclos estrales registrados" : "Selecciona un animal"}
              </Text>
            </View>
          ) : (
            (estralCycles as any[]).map((c) => (
              <View key={c.id} className="bg-surface border border-border rounded-xl p-4 mb-3">
                <Text className="text-foreground font-semibold mb-1">
                  Ciclo iniciado: {c.cycleStartDate}
                </Text>
                {c.cycleEndDate && (
                  <Text className="text-muted text-sm">Fin: {c.cycleEndDate}</Text>
                )}
                {c.cycleLength && (
                  <Text className="text-muted text-sm">Duración: {c.cycleLength} días</Text>
                )}
              </View>
            ))
          )}
        </ScrollView>
      )}

      {activeTab === "inseminations" && (
        <View className="flex-1">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-base font-semibold text-foreground">Inseminaciones</Text>
            {selectedAnimalId && (
              <TouchableOpacity
                onPress={() => setShowInsemModal(true)}
                className="bg-primary px-3 py-1.5 rounded-lg"
              >
                <Text className="text-background text-sm font-medium">+ Agregar</Text>
              </TouchableOpacity>
            )}
          </View>
          {iLoading ? (
            <ActivityIndicator />
          ) : !inseminations.length ? (
            <View className="items-center py-8">
              <Text className="text-3xl mb-2">🧬</Text>
              <Text className="text-muted text-sm">
                {selectedAnimalId ? "Sin inseminaciones registradas" : "Selecciona un animal"}
              </Text>
            </View>
          ) : (
            <ScrollView>
              {(inseminations as any[]).map((ins) => (
                <View key={ins.id} className="bg-surface border border-border rounded-xl p-4 mb-3">
                  <Text className="text-foreground font-semibold">{ins.inseminationDate}</Text>
                  <Text className="text-muted text-sm capitalize">{ins.inseminationType}</Text>
                  {ins.maleIdentifier && (
                    <Text className="text-muted text-sm">Macho: {ins.maleIdentifier}</Text>
                  )}
                  {ins.technician && (
                    <Text className="text-muted text-sm">Técnico: {ins.technician}</Text>
                  )}
                  {ins.successIndicator !== null && (
                    <Text
                      className={`text-xs font-medium mt-1 ${
                        ins.successIndicator ? "text-green-600" : "text-red-500"
                      }`}
                    >
                      {ins.successIndicator ? "✓ Exitosa" : "✗ Sin éxito"}
                    </Text>
                  )}
                </View>
              ))}
            </ScrollView>
          )}
          {selectedAnimalId && (
            <AddInseminationModal
              visible={showInsemModal}
              animalId={selectedAnimalId}
              onClose={() => setShowInsemModal(false)}
            />
          )}
        </View>
      )}

      {activeTab === "pregnancies" && (
        <ScrollView className="flex-1">
          {pLoading ? (
            <ActivityIndicator />
          ) : !pregnancies.length ? (
            <View className="items-center py-8">
              <Text className="text-3xl mb-2">🤰</Text>
              <Text className="text-muted text-sm">
                {selectedAnimalId ? "Sin preñeces registradas" : "Selecciona un animal"}
              </Text>
            </View>
          ) : (
            (pregnancies as any[]).map((p) => (
              <View key={p.id} className="bg-surface border border-border rounded-xl p-4 mb-3">
                <Text className="text-foreground font-semibold">
                  Estado: {pregnancyStatusLabel(p.pregnancyStatus)}
                </Text>
                <Text className="text-muted text-sm">Inicio: {p.pregnancyStartDate}</Text>
                {p.expectedDeliveryDate && (
                  <Text className="text-muted text-sm">
                    Parto esperado: {p.expectedDeliveryDate}
                  </Text>
                )}
              </View>
            ))
          )}
        </ScrollView>
      )}

      {activeTab === "parturitions" && (
        <View className="flex-1 items-center justify-center">
          <Text className="text-3xl mb-2">🐣</Text>
          <Text className="text-muted text-sm text-center">
            {selectedAnimalId ? "Sin partos registrados" : "Selecciona un animal"}
          </Text>
        </View>
      )}
    </ScreenContainer>
  );
}
