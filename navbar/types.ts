// types.ts or src/navigation/types.ts

// Define the root stack navigator's parameters
export type RootStackParamList = {
  Login: undefined; // Login screen takes no parameters
  Home: undefined;  // Home screen takes no parameters
  Profile: undefined; // Profile screen takes no parameters
  Settings: undefined; // Settings screen takes no parameters
  // Add other screens here and their expected params, e.g.:
  // ProductDetail: { productId: string };
  // UserEdit: { userId: string };
};

// If you are using a Bottom Tab Navigator (like your NavigationBar suggests),
// you'd also define its parameter list. For a simple stack, this might not be strictly needed,
// but it's good practice for composite navigators.
export type RootTabParamList = {
  Home: undefined;
  Profile: undefined;
  Settings: undefined;
  // ... any other tabs you have in your NavigationBar
};

// This is crucial for the `useNavigation` hook
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}