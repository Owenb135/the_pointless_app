import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Button, StyleSheet, Text, View, Linking, Pressable, Alert, Platform } from "react-native";
import {Image} from "expo-image";

export default function Index() {
  const [count, setCount] = useState<number>(0);
  const [message, setMessage] = useState<string>("");

  const STORAGE_KEY = "click_count";

  // Load saved count on start
  useEffect(() => {
    loadCount();
  }, []);

  async function loadCount() {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved !== null) {
        setCount(parseInt(saved));
      }
    } catch (e) {
      console.log("Failed to load count");
    }
  }

  async function saveCount(newCount: number) {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, newCount.toString());
    } catch (e) {
      console.log("Failed to save count");
    }
  }

  function updateMessage(value: number) {
    if (value >= 10000) {
      setMessage("🏆 You are the best!");
    } else if (value >= 5000) {
      setMessage("AMAZING");
    } else if (value >= 110) {
      setMessage("📀 1 more DVD");
    } else if (value >= 100) {
      setMessage("📀 DVD");
    } else if (value >= 1) {
      setMessage("Careful little one!");
    } else {
      setMessage("");
    }
  }

  function addOne() {
    const newCount = count + 1;
    setCount(newCount);
    saveCount(newCount);
    updateMessage(newCount);
  }

  function reset() {
    if (Platform.OS === 'web') {
      if (window.confirm("Are you sure you want to reset your count to 0?")) {
        setCount(0);
        setMessage("");
        saveCount(0);
      }
    } else {
      Alert.alert(
        "Reset Count?",
        "Are you sure you want to reset your count to 0?",
        [
          { text: "No", onPress: () => {}, style: "cancel" },
          { 
            text: "Yes", 
            onPress: () => {
              setCount(0);
              setMessage("");
              saveCount(0);
            },
            style: "destructive"
          }
        ]
      );
    }
  }

  function openGitHub() {
    Linking.openURL("https://github.com/Owenb135");
  }

  function openReactNative() {
    Linking.openURL("https://reactnative.dev");
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>The Pointless App</Text>

      <Text style={styles.number}>{count} Click(s)</Text>

      {message ? <Text style={styles.message}>{message}</Text> : null}

      <View style={styles.buttons}>
        <Button title="Click" onPress={addOne} />
        <Button title="Reset" onPress={reset} color="red" />
      </View>

      <View style={styles.cornerLinks}>
        <Pressable 
          onPress={openReactNative}
          accessibilityLabel="Built with React Native"
        >
          <Text>Built with React Native</Text>
        </Pressable>

        <Pressable 
          style={styles.githubButton}
          onPress={openGitHub}
          accessibilityLabel="Open GitHub profile"
        >
          <Image
            source={require('../assets/images/github-logo.svg')}
            accessibilityLabel="GitHub"
            style={{ width: 24, height: 24 }}
          />
        </Pressable>
        <text>© 2026 Owen Baarck</text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "lightblue",
  },

  title: {
    fontSize: 40,
    marginBottom: 20,
    fontWeight: "bold",
  },

  number: {
    fontSize: 39,
    marginBottom: 10,
    fontWeight: "bold",
  },

  message: {
    fontSize: 19,
    marginBottom: 20,
    fontWeight: '800',
    color: '#1092fa',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    letterSpacing: 1,
  },

  buttons: {
    gap: 12,
  },

  cornerLinks: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },

  builtWithText: {
    color: '#333',
    fontSize: 12,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },

  githubButton: {
    padding: 8,
    backgroundColor: '#333',
    borderRadius: 8,
  },

  githubText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
