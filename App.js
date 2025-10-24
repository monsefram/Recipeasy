// App.js
import * as React from "react";
import { Button } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { AuthProvider, useAuth } from "./context/AuthContext";
import LoginScreen from "./screens/LoginScreen";
import SignupScreen from "./screens/SignupScreen";
import RecipesScreen from "./screens/RecipesScreen";
import RecipeForm from "./screens/RecipeForm";

const Stack = createNativeStackNavigator();

function AppStack() {
  const { setAuth, setUser } = useAuth();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: "#111827" },
        headerTintColor: "#E5E7EB",
        contentStyle: { backgroundColor: "#0F172A" },
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} options={{ title: "Login" }} />
      <Stack.Screen name="Signup" component={SignupScreen} options={{ title: "Sign up" }} />

      <Stack.Screen
        name="Recipes"
        component={RecipesScreen}
        options={({ navigation }) => ({
          title: "Recipes",
          headerBackVisible: false,
          gestureEnabled: false,
          headerRight: () => (
            <Button
              title="Log out"
              onPress={() => {
                setAuth(null);
                setUser(null);
                navigation.replace("Login");
              }}
            />
          ),
        })}
      />

      <Stack.Screen name="RecipeForm" component={RecipeForm} options={{ title: "Recipe" }} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <AppStack />
      </NavigationContainer>
    </AuthProvider>
  );
}
