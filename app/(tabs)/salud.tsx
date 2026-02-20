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

type HealthTab = "vaccinations" | "dewormings" | "diagnoses" | "treatments";

function RecordRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between py-1">
      <Text className="text-muted text-sm">{label}</Text>
      <Text className="text-foreground text-sm font-medium">{value}</Text>
    </View>
  );
}

function AddVaccinationModal({
  visible,
  animalId,
  onClose,
}: {
  visible: boolean;
  animalId: number;
  onClose: () => void;
}) {
  const utils = trpc.useUtils();
  const create = trpc.health.vaccinations.create.useMutation({
    onSuccess: () => {
      utils.health.vaccinations.list.invalidate({ animalId });
      onClose();
    },
  });
  const [form, setForm] = useState({
    vaccineName: "",
    vaccinationDate: new Date().toISOString().split("T")[0],
    nextVaccinationDate: "",
    vaccineManufacturer: "",
    administeredBy: "",
    administrationRoute: "intramuscular" as "intramuscular" | "subcutaneous" | "intranasal" | "oral",
    notes: "",
  });

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View className="flex-1 bg-background p-6">
        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-xl font-bold text-foreground">Nueva Vacunación</Text>
          <TouchableOpacity onPress={onClose}>
            <Text className="text-primary">Cancelar</Text>
          </TouchableOpacity>
        </View>
        <ScrollView>
          {[
            { label: "Nombre de vacuna *", key: "vaccineName", placeholder: "Ej. Fiebre Aftosa" },
            { label: "Fecha *", key: "vaccinationDate", placeholder: "YYYY-MM-DD" },
            { label: "Próxima vacunación", key: "nextVaccinationDate", placeholder: "YYYY-MM-DD" },
            { label: "Fabricante", key: "vaccineManufacturer", placeholder: "Ej. Laboratorio X" },
            { label: "Administrado por", key: "administeredBy", placeholder: "Nombre del veterinario" },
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
            <Text className="text-sm font-medium text-foreground mb-2">Vía de administración *</Text>
            <View className="flex-row flex-wrap gap-2">
              {(
                [
                  ["intramuscular", "IM"],
                  ["subcutaneous", "SC"],
                  ["intranasal", "Nasal"],
                  ["oral", "Oral"],
                ] as const
              ).map(([val, lbl]) => (
                <TouchableOpacity
                  key={val}
                  onPress={() => setForm((f) => ({ ...f, administrationRoute: val }))}
                  className={`px-4 py-2 rounded-lg border ${
                    form.administrationRoute === val
                      ? "bg-primary border-primary"
                      : "bg-surface border-border"
                  }`}
                >
                  <Text
                    className={form.administrationRoute === val ? "text-background font-medium" : "text-foreground"}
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
          {create.isPending ? <ActivityIndicator color="#fff" /> : (
            <Text className="text-background font-semibold">Guardar</Text>
          )}
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

function AnimalSelector({
  animals,
  selectedId,
  onSelect,
}: {
  animals: any[];
  selectedId: number | null;
  onSelect: (id: number) => void;
}) {
  if (!animals.length) return (
    <Text className="text-muted text-sm text-center py-4">Sin animales registrados</Text>
  );
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
      <View className="flex-row gap-2 px-1">
        {animals.map((a) => (
          <TouchableOpacity
            key={a.id}
            onPress={() => onSelect(a.id)}
            className={`px-3 py-2 rounded-lg border ${
              selectedId === a.id
                ? "bg-primary border-primary"
                : "bg-surface border-border"
            }`}
          >
            <Text className={selectedId === a.id ? "text-background text-sm font-medium" : "text-foreground text-sm"}>
              {a.uniqueIdentifier}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

export default function SaludScreen() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<HealthTab>("vaccinations");
  const [selectedAnimalId, setSelectedAnimalId] = useState<number | null>(null);
  const [showVaccModal, setShowVaccModal] = useState(false);

  const { data: animals = [] } = trpc.animals.list.useQuery(undefined, { enabled: !!user });

  const { data: vaccinations = [], isLoading: vaccLoading } =
    trpc.health.vaccinations.list.useQuery(
      { animalId: selectedAnimalId! },
      { enabled: !!selectedAnimalId && activeTab === "vaccinations" }
    );

  const { data: dewormings = [], isLoading: dewLoading } =
    trpc.health.dewormings.list.useQuery(
      { animalId: selectedAnimalId! },
      { enabled: !!selectedAnimalId && activeTab === "dewormings" }
    );

  const tabs: { key: HealthTab; label: string }[] = [
    { key: "vaccinations", label: "Vacunas" },
    { key: "dewormings", label: "Desparasitaciones" },
    { key: "diagnoses", label: "Diagnósticos" },
    { key: "treatments", label: "Tratamientos" },
  ];

  return (
    <ScreenContainer className="p-4">
      <Text className="text-2xl font-bold text-foreground mb-4">Salud Animal</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
        <View className="flex-row gap-2">
          {tabs.map((t) => (
            <TouchableOpacity
              key={t.key}
              onPress={() => setActiveTab(t.key)}
              className={`px-4 py-2 rounded-full border ${
                activeTab === t.key ? "bg-primary border-primary" : "bg-surface border-border"
              }`}
            >
              <Text className={activeTab === t.key ? "text-background font-medium text-sm" : "text-foreground text-sm"}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <Text className="text-sm text-muted mb-2">Seleccionar animal:</Text>
      <AnimalSelector
        animals={animals as any[]}
        selectedId={selectedAnimalId}
        onSelect={setSelectedAnimalId}
      />

      {activeTab === "vaccinations" && (
        <View className="flex-1">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-base font-semibold text-foreground">Vacunaciones</Text>
            {selectedAnimalId && (
              <TouchableOpacity
                onPress={() => setShowVaccModal(true)}
                className="bg-primary px-3 py-1.5 rounded-lg"
              >
                <Text className="text-background text-sm font-medium">+ Agregar</Text>
              </TouchableOpacity>
            )}
          </View>
          {vaccLoading ? (
            <ActivityIndicator />
          ) : !vaccinations.length ? (
            <View className="items-center py-8">
              <Text className="text-3xl mb-2">💉</Text>
              <Text className="text-muted text-sm">
                {selectedAnimalId ? "Sin registros de vacunación" : "Selecciona un animal"}
              </Text>
            </View>
          ) : (
            <ScrollView>
              {(vaccinations as any[]).map((v) => (
                <View key={v.id} className="bg-surface border border-border rounded-xl p-4 mb-3">
                  <Text className="text-foreground font-semibold">{v.vaccineName}</Text>
                  <RecordRow label="Fecha" value={v.vaccinationDate} />
                  {v.nextVaccinationDate && (
                    <RecordRow label="Próxima" value={v.nextVaccinationDate} />
                  )}
                  <RecordRow label="Vía" value={v.administrationRoute} />
                  {v.administeredBy && <RecordRow label="Aplicado por" value={v.administeredBy} />}
                </View>
              ))}
            </ScrollView>
          )}
          {selectedAnimalId && (
            <AddVaccinationModal
              visible={showVaccModal}
              animalId={selectedAnimalId}
              onClose={() => setShowVaccModal(false)}
            />
          )}
        </View>
      )}

      {activeTab === "dewormings" && (
        <View className="flex-1">
          <Text className="text-base font-semibold text-foreground mb-3">Desparasitaciones</Text>
          {dewLoading ? (
            <ActivityIndicator />
          ) : !dewormings.length ? (
            <View className="items-center py-8">
              <Text className="text-3xl mb-2">🔬</Text>
              <Text className="text-muted text-sm">
                {selectedAnimalId ? "Sin registros de desparasitación" : "Selecciona un animal"}
              </Text>
            </View>
          ) : (
            <ScrollView>
              {(dewormings as any[]).map((d) => (
                <View key={d.id} className="bg-surface border border-border rounded-xl p-4 mb-3">
                  <Text className="text-foreground font-semibold">{d.productName}</Text>
                  <RecordRow label="Tipo" value={d.dewormingType} />
                  <RecordRow label="Fecha" value={d.dewormingDate} />
                  <RecordRow label="Dosis" value={d.dosage} />
                  {d.nextDewormingDate && (
                    <RecordRow label="Próxima" value={d.nextDewormingDate} />
                  )}
                </View>
              ))}
            </ScrollView>
          )}
        </View>
      )}

      {(activeTab === "diagnoses" || activeTab === "treatments") && (
        <View className="flex-1 items-center justify-center">
          <Text className="text-3xl mb-2">🩺</Text>
          <Text className="text-foreground font-semibold mb-1">
            {activeTab === "diagnoses" ? "Diagnósticos" : "Tratamientos"}
          </Text>
          <Text className="text-muted text-sm text-center">
            {selectedAnimalId
              ? "Funcionalidad disponible · usa el servidor tRPC directamente"
              : "Selecciona un animal para ver registros"}
          </Text>
        </View>
      )}
    </ScreenContainer>
  );
}
