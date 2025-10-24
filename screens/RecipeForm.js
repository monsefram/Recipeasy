// screens/RecipeForm.js
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { View, Text, TextInput, Button, StyleSheet, Alert } from "react-native";
import { useAuth } from "../context/AuthContext";
import { getRecipe, createRecipe, updateRecipe, deleteRecipe } from "../services/recipesService";

export default function RecipeForm({ route, navigation }) {
  // On attend un param `id` (null = ajout, number = édition)
  const { id = null } = route.params ?? {};
  const editing = id != null;

  const { auth, user } = useAuth();

  // Modèle local (UI)
  const [model, setModel] = useState({
    id: id,
    category: "",
    name: "",
    duration_hours: "",
    duration_minutes: "",
    description: "",
  });

  const isValid = useMemo(() => {
    const cat = Number(model.category);
    const h = Number(model.duration_hours);
    const m = Number(model.duration_minutes);
    if (!Number.isInteger(cat)) return false;
    if (!model.name?.trim()) return false;
    if (!Number.isInteger(h) || h < 0 || h > 12) return false;
    if (!Number.isInteger(m) || m < 0 || m > 59) return false;
    if (h === 0 && m === 0) return false;
    return true;
  }, [model]);

  // Charger la recette depuis Martha en édition
  useEffect(() => {
    if (!editing) return;
    (async () => {
      try {
        const r = await getRecipe(auth, user.id, id);
        setModel({
          id: r.id,
          category: String(r.category ?? ""),
          name: r.name ?? "",
          duration_hours: String(r.duration_hours ?? "0"),
          duration_minutes: String(r.duration_minutes ?? "0"),
          description: r.description ?? "",
        });
      } catch (e) {
        Alert.alert("Chargement", e.message || "Erreur de chargement de la recette");
        navigation.goBack();
      }
    })();
  }, [editing, id, auth, user?.id, navigation]);

  // Bouton Save dans le header quand on édite
  useLayoutEffect(() => {
    if (!editing) return;
    navigation.setOptions({
      headerRight: () => (
        <Button title="Save" onPress={handleSave} disabled={!isValid} />
      ),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigation, editing, isValid, model]);

  function update(field, value) {
    setModel((m) => ({ ...m, [field]: value }));
  }

  function validateOrAlert() {
    const cat = Number(model.category);
    const h = Number(model.duration_hours);
    const m = Number(model.duration_minutes);
    if (!Number.isInteger(cat)) return "Catégorie requise (nombre).";
    if (!model.name?.trim()) return "Nom requis.";
    if (!Number.isInteger(h) || h < 0 || h > 12) return "Heures entre 0 et 12.";
    if (!Number.isInteger(m) || m < 0 || m > 59) return "Minutes entre 0 et 59.";
    if (h === 0 && m === 0) return "Durée totale doit être > 0.";
    return null;
  }

  async function handleSave() {
    const err = validateOrAlert();
    if (err) {
      Alert.alert("Erreur de validation", err);
      return;
    }

    try {
      if (editing) {
        // UPDATE
        await updateRecipe(auth, {
          id: model.id,
          category: Number(model.category),
          name: model.name.trim(),
          duration_hours: Number(model.duration_hours),
          duration_minutes: Number(model.duration_minutes),
          description: model.description?.trim() ?? "",
        });
        Alert.alert("Succès", "Recette mise à jour");
        navigation.goBack(); // RecipesScreen recharge au focus
      } else {
        // CREATE
        const { id: newId } = await createRecipe(auth, user.id, {
          category: Number(model.category),
          name: model.name.trim(),
          duration_hours: Number(model.duration_hours),
          duration_minutes: Number(model.duration_minutes),
          description: model.description?.trim() ?? "",
        });
        Alert.alert("Succès", "Recette créée");
        navigation.goBack(); // retour à la liste (elle se recharge)
        // Alternative si tu veux enchaîner sur l’édition :
        // navigation.replace("RecipeForm", { id: newId });
      }
    } catch (e) {
      Alert.alert("Enregistrement", e.message || "Erreur d’enregistrement");
    }
  }

  async function handleDelete() {
    Alert.alert("Suppression", "Supprimer définitivement cette recette ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteRecipe(auth, user.id, model.id);
            Alert.alert("Succès", "Recette supprimée");
            navigation.goBack();
          } catch (e) {
            Alert.alert("Suppression", e.message || "Erreur de suppression");
          }
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {editing ? "Éditer une recette" : "Ajouter une recette"}
      </Text>

      <Text style={styles.label}>Catégorie (nombre)</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={String(model.category ?? "")}
        onChangeText={(v) => update("category", v)}
      />

      <Text style={styles.label}>Nom</Text>
      <TextInput
        style={styles.input}
        value={model.name}
        onChangeText={(v) => update("name", v)}
        placeholder="ex: Pizza"
      />

      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Heures (0–12)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={String(model.duration_hours ?? "0")}
            onChangeText={(v) => update("duration_hours", v)}
          />
        </View>
        <View style={{ width: 12 }} />
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Minutes (0–59)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={String(model.duration_minutes ?? "0")}
            onChangeText={(v) => update("duration_minutes", v)}
          />
        </View>
      </View>

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, { height: 96 }]}
        multiline
        value={model.description}
        onChangeText={(v) => update("description", v)}
        placeholder="Courte description"
      />

      {/* Save : bouton en bas uniquement pour l'ajout ; en édition il est dans le header */}
      {!editing && (
        <Button title="Save" onPress={handleSave} disabled={!isValid} />
      )}

      {/* Delete : en édition uniquement */}
      {editing && (
        <View style={{ marginTop: 12 }}>
          <Button title="Delete" color="#dc2626" onPress={handleDelete} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12, backgroundColor: "#0f9a94" },
  title: { fontSize: 20, fontWeight: "700", marginBottom: 12 },
  label: { fontWeight: "600", marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 10,
    backgroundColor: "#fff",
  },
  row: { flexDirection: "row" },
});
