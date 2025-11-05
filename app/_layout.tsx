import { Stack } from "expo-router";

export default function Layout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true, // Show the header
        headerTitle: "Smart Curtain", // Set the title
        headerTitleAlign: "center", // Center the title
        headerStyle: { backgroundColor: "#f0f0f5" }, // Header background color
        headerTintColor: "#333", // Text color
        headerTitleStyle: {
          fontSize: 30, // Increase font size
          fontWeight: "semibold", // Make it bold
        },
        contentStyle: { backgroundColor: "#f0f0f5" }, // Page background color
      }}
    />
  );
}
