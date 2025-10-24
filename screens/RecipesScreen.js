// screens/RecipesScreen.js
import React, { useCallback, useEffect, useState } from "react";
import { View, Text, FlatList, Button, Alert, RefreshControl, TouchableOpacity } from "react-native";
import { useAuth } from "../context/AuthContext";
import { listRecipes, deleteRecipe } from "../services/recipesService";

export default function RecipesScreen({ navigation }) {
  const { auth, user } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await listRecipes(auth, user.id);
      setRecipes(rows);
    } catch (e) {
      Alert.alert("Chargement", e.message || "Erreur chargement recettes");
    } finally {
      setLoading(false);
    }
  }, [auth, user?.id]);

  useEffect(() => { load(); }, [load]);

  function confirmDelete(id) {
    Alert.alert("Supprimer", "Confirmer la suppression ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: async () => {
          try { await deleteRecipe(auth, user.id, id); load(); }
          catch (e) { Alert.alert("Suppression", e.message || "Erreur suppression"); }
        },
      },
    ]);
  }

  return (
    <View style={{ flex: 1, padding: 12, gap: 12 }}>
      <Button title="Ajouter une recette" onPress={() => navigation.navigate("RecipeForm", { id: null })} />
      <FlatList
        data={recipes}
        keyExtractor={(it) => String(it.id)}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => navigation.navigate("RecipeForm", { id: item.id })}
            style={{ padding: 12, borderRadius: 8, backgroundColor: "#1f2937", marginBottom: 8 }}
          >
            <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>{item.name}</Text>
            <Text style={{ color: "#e5e7eb", marginVertical: 4 }} numberOfLines={2}>
              {item.description}
            </Text>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Button title="Éditer" onPress={() => navigation.navigate("RecipeForm", { id: item.id })} />
              <Button title="Supprimer" color="#dc2626" onPress={() => confirmDelete(item.id)} />
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
