// screens/RecipesScreen.js
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  TouchableOpacity,
  Button,
  Alert,
  RefreshControl,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { listRecipes, deleteRecipe } from "../services/recipesService";

const CATEGORY_ICON = { 0: "☕️", 1: "🥗", 2: "🍔", 3: "🍰", 4: "🍝" };
const pad2 = (n) => String(n).padStart(2, "0");
const formatDuration = (h, m) => `${h}h${pad2(m)}`;

function mapRow(r) {
  return {
    id: r.id,
    category: Number(r.category) || 0,
    name: r.name ?? "",
    durationHours: Number(r.duration_hours) || 0,
    durationMinutes: Number(r.duration_minutes) || 0,
    description: r.description ?? "",
  };
}

export default function RecipesScreen({ navigation }) {
  const { auth, user } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await listRecipes(auth, user.id);
      setRecipes(rows.map(mapRow));
    } catch (e) {
      Alert.alert("Chargement", e.message || "Erreur de chargement des recettes");
    } finally {
      setLoading(false);
    }
  }, [auth, user?.id]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const unsub = navigation.addListener("focus", load);
    return unsub;
  }, [navigation, load]);

  const sorted = useMemo(
    () => [...recipes].sort((a, b) => a.name.localeCompare(b.name)),
    [recipes]
  );

  const openDetail = (item) =>
    navigation.navigate("RecipeForm", { id: item.id });
  const openAdd = () =>
    navigation.navigate("RecipeForm", { id: null });
  const openRandomRecipe = () => {
    if (recipes.length === 0) return;
    const idx = Math.floor(Math.random() * recipes.length);
    navigation.navigate("RecipeForm", { id: recipes[idx].id });
  };
  const confirmDelete = (id) => {
    Alert.alert("Supprimer", "Confirmer la suppression ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: async () => {
          try { await deleteRecipe(auth, user.id, id); load(); }
          catch (e) { Alert.alert("Suppression", e.message || "Erreur de suppression"); }
        },
      },
    ]);
  };

  const renderItem = ({ item }) => {
    const icon = CATEGORY_ICON[item.category] ?? "🍽️";
    return (
      <Pressable
        onPress={() => openDetail(item)}
        android_ripple={{ color: "#eee" }}
        style={({ pressed }) => [styles.row, pressed && { backgroundColor: "#f2f2f2" }]}
      >
        <View style={styles.iconBox}>
          <Text style={styles.icon}>{icon}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.rowTop}>
            <Text style={styles.duration}>
              {formatDuration(item.durationHours, item.durationMinutes)}
            </Text>
            <Text style={styles.name}>{item.name}</Text>
          </View>
          <Text style={styles.desc} numberOfLines={1}>{item.description}</Text>
        </View>
        <TouchableOpacity onPress={() => confirmDelete(item.id)} style={styles.deleteBtn}>
          <Text style={styles.deleteTxt}>🗑️</Text>
        </TouchableOpacity>
      </Pressable>
    );
  };

  const Separator = () => <View style={styles.separator} />;
  const Empty = () => (
    <View style={styles.emptyWrap}>
      <Text style={styles.emptyText}>No recipes yet...</Text>
    </View>
  );

  return (
    <View style={styles.screen}>
      <View style={styles.container}>
        <Text style={styles.title}>Liste des recettes</Text>

        <View style={styles.rowButtons}>
          <Button title="View (random)" onPress={openRandomRecipe} />
          {/* Bouton Add supprimé ici */}
        </View>

        <FlatList
          data={sorted}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          ItemSeparatorComponent={Separator}
          ListEmptyComponent={Empty}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
          contentContainerStyle={sorted.length === 0 && { flex: 1 }}
        />
      </View>

      {/* FAB + toujours visible et bien en bas */}
      <TouchableOpacity style={styles.fab} onPress={openAdd} activeOpacity={0.8}>
        <Text style={styles.fabPlus}>＋</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#0f9a94" },
  container: { padding: 16, paddingBottom: 100 },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 12, color: "rgba(255,255,255,1)" },

  rowButtons: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 24,
    marginBottom: 12,
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "transparent",
  },

  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 10 },
  iconBox: {
    width: 34, height: 34, borderRadius: 6, alignItems: "center", justifyContent: "center",
    marginRight: 12, backgroundColor: "rgba(0,0,0,0.06)",
  },
  icon: { fontSize: 16 },
  rowTop: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  duration: { fontSize: 12, fontWeight: "700", color: "#0a0a0a" },
  name: { fontSize: 16, fontWeight: "800", color: "#0a0a0a" },
  desc: { fontSize: 12, color: "#162a2a", marginTop: 2 },

  deleteBtn: { paddingHorizontal: 8, paddingVertical: 6, marginLeft: 6 },
  deleteTxt: { fontSize: 16 },

  separator: { height: StyleSheet.hairlineWidth, backgroundColor: "rgba(0,0,0,0.2)", marginLeft: 60 },

  emptyWrap: { flex: 1, alignItems: "center", justifyContent: "center", paddingBottom: 40 },
  emptyText: { color: "rgba(255,255,255,0.85)", fontSize: 18, fontWeight: "700" },

  fab: {
    position: "absolute",
    right: 24,
    bottom: 24,            // bien collé en bas
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#ffa412",
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
  },
  fabPlus: { fontSize: 30, color: "#fff", lineHeight: 30 },
});
