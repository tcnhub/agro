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

function AnimalCard({ animal }: { animal: any }) {
  const statusColor =
    animal.initialHealthStatus === "healthy"
      ? "text-green-600"
      : animal.initialHealthStatus === "recovering"
        ? "text-yellow-600"
        : "text-red-600";

  return (
    <View className="bg-surface border border-border rounded-xl p-4 mb-3">
      <View className="flex-row justify-between items-start">
        <View className="flex-1">
          <Text className="text-foreground font-semibold text-base">
            {animal.uniqueIdentifier}
          </Text>
          <Text className="text-muted text-sm mt-0.5">
            {animal.species} · {animal.breed}
          </Text>
          <Text className="text-muted text-sm">
            {animal.sex === "male" ? "Macho" : "Hembra"} ·{" "}
            {new Date(animal.dateOfBirth).toLocaleDateString("es")}
          </Text>
        </View>
        <View className="items-end gap-1">
          <Text className={`text-xs font-medium ${statusColor}`}>
            {animal.initialHealthStatus === "healthy"
              ? "Saludable"
              : animal.initialHealthStatus === "recovering"
                ? "Recuperándose"
                : "En tratamiento"}
          </Text>
          {!animal.isActive && (
            <Text className="text-xs text-muted">Inactivo</Text>
          )}
        </View>
      </View>
      {animal.notes ? (
        <Text className="text-muted text-xs mt-2 italic">{animal.notes}</Text>
      ) : null}
    </View>
  );
}

function AddAnimalModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const utils = trpc.useUtils();
  const createAnimal = trpc.animals.create.useMutation({
    onSuccess: () => {
      utils.animals.list.invalidate();
      onClose();
    },
  });

  const [form, setForm] = useState({
    uniqueIdentifier: "",
    species: "",
    breed: "",
    dateOfBirth: "",
    sex: "female" as "male" | "female",
    initialHealthStatus: "healthy" as "healthy" | "recovering" | "under_treatment",
    notes: "",
  });

  const field = (key: keyof typeof form) => ({
    value: form[key] as string,
    onChangeText: (v: string) => setForm((f) => ({ ...f, [key]: v })),
  });

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View className="flex-1 bg-background p-6">
        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-xl font-bold text-foreground">Nuevo Animal</Text>
          <TouchableOpacity onPress={onClose}>
            <Text className="text-primary text-base">Cancelar</Text>
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {[
            { label: "Identificador único *", key: "uniqueIdentifier", placeholder: "Ej. BOV-001" },
            { label: "Especie *", key: "species", placeholder: "Ej. Bos taurus" },
            { label: "Raza *", key: "breed", placeholder: "Ej. Holstein" },
            { label: "Fecha de nacimiento *", key: "dateOfBirth", placeholder: "YYYY-MM-DD" },
            { label: "Notas", key: "notes", placeholder: "Observaciones..." },
          ].map(({ label, key, placeholder }) => (
            <View key={key} className="mb-4">
              <Text className="text-sm font-medium text-foreground mb-1">{label}</Text>
              <TextInput
                className="border border-border rounded-lg px-3 py-2.5 text-foreground bg-surface"
                placeholder={placeholder}
                placeholderTextColor="#9ca3af"
                {...field(key as keyof typeof form)}
              />
            </View>
          ))}

          <View className="mb-4">
            <Text className="text-sm font-medium text-foreground mb-2">Sexo *</Text>
            <View className="flex-row gap-3">
              {(["female", "male"] as const).map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => setForm((f) => ({ ...f, sex: s }))}
                  className={`flex-1 py-2.5 rounded-lg border ${
                    form.sex === s
                      ? "bg-primary border-primary"
                      : "bg-surface border-border"
                  }`}
                >
                  <Text
                    className={`text-center font-medium ${
                      form.sex === s ? "text-background" : "text-foreground"
                    }`}
                  >
                    {s === "female" ? "Hembra" : "Macho"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View className="mb-6">
            <Text className="text-sm font-medium text-foreground mb-2">Estado de salud *</Text>
            <View className="gap-2">
              {(
                [
                  ["healthy", "Saludable"],
                  ["recovering", "Recuperándose"],
                  ["under_treatment", "En tratamiento"],
                ] as const
              ).map(([val, label]) => (
                <TouchableOpacity
                  key={val}
                  onPress={() => setForm((f) => ({ ...f, initialHealthStatus: val }))}
                  className={`py-2.5 px-3 rounded-lg border ${
                    form.initialHealthStatus === val
                      ? "bg-primary border-primary"
                      : "bg-surface border-border"
                  }`}
                >
                  <Text
                    className={`font-medium ${
                      form.initialHealthStatus === val
                        ? "text-background"
                        : "text-foreground"
                    }`}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>

        <TouchableOpacity
          onPress={() => createAnimal.mutate(form)}
          disabled={createAnimal.isPending}
          className="bg-primary py-3.5 rounded-xl items-center mt-4"
        >
          {createAnimal.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-background font-semibold text-base">Guardar Animal</Text>
          )}
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

export default function AnimalesScreen() {
  const { user } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const { data: animals, isLoading } = trpc.animals.list.useQuery(undefined, {
    enabled: !!user,
  });

  return (
    <ScreenContainer className="p-4">
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-2xl font-bold text-foreground">Animales</Text>
        <TouchableOpacity
          onPress={() => setShowModal(true)}
          className="bg-primary px-4 py-2 rounded-xl"
        >
          <Text className="text-background font-semibold">+ Agregar</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
        </View>
      ) : !animals?.length ? (
        <View className="flex-1 items-center justify-center gap-3">
          <Text className="text-5xl">🐄</Text>
          <Text className="text-foreground text-lg font-semibold">Sin animales registrados</Text>
          <Text className="text-muted text-center text-sm">
            Agrega tu primer animal para comenzar a gestionar tu hato.
          </Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text className="text-muted text-sm mb-3">{animals.length} animal(es) registrado(s)</Text>
          {animals.map((a: any) => (
            <AnimalCard key={a.id} animal={a} />
          ))}
        </ScrollView>
      )}

      <AddAnimalModal visible={showModal} onClose={() => setShowModal(false)} />
    </ScreenContainer>
  );
}
