// screens/RecipeForm.js
import React, { useEffect, useLayoutEffect, useState } from "react";
import { View, TextInput, Button, Alert } from "react-native";
import { useAuth } from "../context/AuthContext";
import { getRecipe, createRecipe, updateRecipe } from "../services/recipesService";

export default function RecipeForm({ route, navigation }) {
  const { id } = route.params ?? { id: null };
  const editing = !!id;
  const { auth, user } = useAuth();

  const [model, setModel] = useState({
    id: null,
    category: "",
    name: "",
    duration_hours: "",
    duration_minutes: "",
    description: "",
  });

  useEffect(() => {
    if (!editing) return;
    (async () => {
      try {
        const r = await getRecipe(auth, user.id, id);
        setModel(r);
      } catch (e) {
        Alert.alert("Chargement", e.message || "Erreur chargement recette");
      }
    })();
  }, [editing, id, auth, user?.id]);

  // Bouton Save en édition (headerRight)
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: editing ? () => <Button title="Save" onPress={handleSave} /> : undefined,
    });
  }, [navigation, editing, model]);

  async function handleSave() {
    try {
      if (editing) {
        await updateRecipe(auth, model);
        Alert.alert("Succès", "Recette mise à jour");
        navigation.goBack();
      } else {
        const { id: newId } = await createRecipe(auth, user.id, model);
        Alert.alert("Succès", "Recette créée");
        navigation.replace("RecipeForm", { id: newId });
      }
    } catch (e) {
      Alert.alert("Enregistrement", e.message || "Erreur enregistrement");
    }
  }

  return (
    <View style={{ flex: 1, gap: 12, padding: 16 }}>
      <TextInput
        placeholder="Catégorie (number)"
        keyboardType="numeric"
        value={String(model.category ?? "")}
        onChangeText={(v) => setModel((m) => ({ ...m, category: v }))}
        style={{ backgroundColor: "#fff", padding: 12, borderRadius: 8 }}
      />
      <TextInput
        placeholder="Nom"
        value={model.name ?? ""}
        onChangeText={(v) => setModel((m) => ({ ...m, name: v }))}
        style={{ backgroundColor: "#fff", padding: 12, borderRadius: 8 }}
      />
      <TextInput
        placeholder="Durée (heures)"
        keyboardType="numeric"
        value={String(model.duration_hours ?? "")}
        onChangeText={(v) => setModel((m) => ({ ...m, duration_hours: v }))}
        style={{ backgroundColor: "#fff", padding: 12, borderRadius: 8 }}
      />
      <TextInput
        placeholder="Durée (minutes)"
        keyboardType="numeric"
        value={String(model.duration_minutes ?? "")}
        onChangeText={(v) => setModel((m) => ({ ...m, duration_minutes: v }))}
        style={{ backgroundColor: "#fff", padding: 12, borderRadius: 8 }}
      />
      <TextInput
        placeholder="Description"
        value={model.description ?? ""}
        onChangeText={(v) => setModel((m) => ({ ...m, description: v }))}
        style={{ backgroundColor: "#fff", padding: 12, borderRadius: 8, minHeight: 100 }}
        multiline
      />

      {!editing && <Button title="Save" onPress={handleSave} />}
    </View>
  );
}
