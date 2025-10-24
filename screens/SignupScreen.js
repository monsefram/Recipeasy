// screens/SignupScreen.js
import React, { useState } from "react";
import { View, TextInput, Button, Alert, Text } from "react-native";
import { useAuth } from "../context/AuthContext";
import { signupWithMartha } from "../services/authService";

export default function SignupScreen({ navigation }) {
  const { setAuth, setUser } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup() {
    try {
      if (!username.trim() || !password) {
        Alert.alert("Inscription", "Utilisateur et mot de passe requis.");
        return;
      }
      if (password !== confirm) {
        Alert.alert("Inscription", "Les mots de passe ne correspondent pas.");
        return;
      }
      setLoading(true);
      const { auth, user } = await signupWithMartha(username.trim(), password);
      setAuth(auth);
      setUser(user);
      navigation.replace("Recipes");
    } catch (e) {
      Alert.alert("Inscription", e.message || "Erreur d’inscription");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={{ flex: 1, gap: 12, padding: 16 }}>
      <Text style={{ color: "#e5e7eb", fontSize: 18, marginBottom: 4 }}>
        Créer un compte
      </Text>
      <TextInput
        placeholder="Username"
        autoCapitalize="none"
        value={username}
        onChangeText={setUsername}
        style={{ backgroundColor: "#fff", padding: 12, borderRadius: 8 }}
      />
      <TextInput
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={{ backgroundColor: "#fff", padding: 12, borderRadius: 8 }}
      />
      <TextInput
        placeholder="Confirm password"
        secureTextEntry
        value={confirm}
        onChangeText={setConfirm}
        style={{ backgroundColor: "#fff", padding: 12, borderRadius: 8 }}
      />
      <Button title={loading ? "..." : "Sign up"} onPress={handleSignup} />
      <View style={{ height: 8 }} />
      <Button title="J’ai déjà un compte → Login" onPress={() => navigation.replace("Login")} />
    </View>
  );
}
