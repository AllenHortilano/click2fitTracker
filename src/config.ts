import Constants from "expo-constants";
import { Platform } from "react-native";

let API_BASE = "http://localhost:8000"; // fallback for iOS simulator and web

if (Platform.OS === "android") {
    // Running on physical Android device
    if (Constants.expoConfig?.hostUri) {
        const ip = Constants.expoConfig.hostUri.split(":")[0];
        API_BASE = `http://${ip}:8000`;
    } else {
        // Running on Android Emulator
        API_BASE = "http://10.0.2.2:8000";
    }
}

export const API_URL = `${API_BASE}/api/menu/today`;
export { API_BASE };

