// screens/LoginScreen.js
import React, { useState } from "react";
import { View, TextInput, Button, Alert, ActivityIndicator } from "react-native";
import { useAuth } from "../context/AuthContext";
import { loginWithMartha } from "../services/authService";

export default function LoginScreen({ navigation }) {
  const { setAuth, setUser } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    try {
      if (!username.trim() || !password) {
        Alert.alert("Connexion", "Utilisateur et mot de passe requis.");
        return;
      }
      setLoading(true);
      const { auth, user } = await loginWithMartha(username.trim(), password);
      setAuth(auth);
      setUser(user); // { id, username }
      navigation.replace("Recipes");
    } catch (e) {
      Alert.alert("Connexion", e.message || "Erreur de connexion");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={{ flex: 1, padding: 16, gap: 12, justifyContent: "center" }}>
      <TextInput
        placeholder="Username"
        autoCapitalize="none"
        value={username}
        onChangeText={setUsername}
        style={{
          backgroundColor: "#fff",
          padding: 12,
          borderRadius: 8,
        }}
      />
      <TextInput
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={{
          backgroundColor: "#fff",
          padding: 12,
          borderRadius: 8,
        }}
      />

      <Button title={loading ? "..." : "Login"} onPress={handleLogin} />
      {loading && <ActivityIndicator style={{ marginTop: 8 }} />}

      <View style={{ height: 8 }} />
      <Button
        title="Créer un compte"
        onPress={() => navigation.replace("Signup")}
      />
    </View>
  );
}
