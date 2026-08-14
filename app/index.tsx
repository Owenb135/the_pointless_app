import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Button, StyleSheet, Text, View, Linking, Pressable, Alert, Platform } from "react-native";
import {Image} from "expo-image";

export default function Index() {
  const [count, setCount] = useState<number>(0);
  const [message, setMessage] = useState<string>("");
  const [upgraded, setUpgraded] = useState<boolean>(false);
  const [upgradePromptShown, setUpgradePromptShown] = useState<boolean>(false);
  // second upgrade: increase from 5 -> 10 clicks per click
  const [secondUpgraded, setSecondUpgraded] = useState<boolean>(false);
  const [secondUpgradePromptShown, setSecondUpgradePromptShown] = useState<boolean>(false);

  const STORAGE_KEY = "click_count";
  const UPGRADE_KEY = "upgraded";
  const UPGRADE2_KEY = "upgraded2";

  // Load saved count and upgrade state on start
  useEffect(() => {
    loadCount();
  }, []);

  async function loadCount() {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved !== null) {
        setCount(parseInt(saved));
      }
      const savedUpgraded = await AsyncStorage.getItem(UPGRADE_KEY);
      if (savedUpgraded !== null) {
        setUpgraded(savedUpgraded === "true");
      }
      const savedUpgraded2 = await AsyncStorage.getItem(UPGRADE2_KEY);
      if (savedUpgraded2 !== null) {
        setSecondUpgraded(savedUpgraded2 === "true");
      }
    } catch (e) {
      console.log("Failed to load state");
    }
  }

  async function saveCount(newCount: number) {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, newCount.toString());
    } catch (e) {
      console.log("Failed to save count");
    }
  }

  async function saveUpgraded(flag: boolean) {
    try {
      await AsyncStorage.setItem(UPGRADE_KEY, flag ? "true" : "false");
    } catch (e) {
      console.log("Failed to save upgrade state");
    }
  }

  async function saveSecondUpgraded(flag: boolean) {
    try {
      await AsyncStorage.setItem(UPGRADE2_KEY, flag ? "true" : "false");
    } catch (e) {
      console.log("Failed to save second upgrade state");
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

  // Prompt the user once when they reach 1000 clicks and are not upgraded
  useEffect(() => {
    if (count >= 1000 && !upgraded && !upgradePromptShown) {
      setUpgradePromptShown(true);
      // Use Alert so behavior works on native and web (web will fallback to confirm in reset)
      if (Platform.OS === 'web') {
        if (window.confirm("Congrats, would you like to upgrade your button?")) {
          setUpgraded(true);
          saveUpgraded(true);
        }
      } else {
        Alert.alert(
          "Congrats!",
          "Would you like to upgrade your button?",
          [
            { text: "No", onPress: () => {}, style: "cancel" },
            { text: "Yes", onPress: () => { setUpgraded(true); saveUpgraded(true); } }
          ]
        );
      }
    }
  }, [count, upgraded, upgradePromptShown]);

  // Prompt for 2nd upgrade at 2000 clicks (requires first upgrade)
  useEffect(() => {
    if (count >= 2000 && upgraded && !secondUpgraded && !secondUpgradePromptShown) {
      setSecondUpgradePromptShown(true);
      if (Platform.OS === 'web') {
        if (window.confirm("Upgrade clicks-per-click to 10 for a cost of 500 clicks?")) {
          // subtract 500 clicks as cost
          const after = Math.max(0, count - 500);
          setCount(after);
          saveCount(after);
          setSecondUpgraded(true);
          saveSecondUpgraded(true);
          updateMessage(after);
        }
      } else {
        Alert.alert(
          "Upgrade Available",
          "Upgrade clicks-per-click to 10 for a cost of 500 clicks?",
          [
            { text: "No", onPress: () => {}, style: "cancel" },
            { text: "Yes", onPress: () => {
                const after = Math.max(0, count - 500);
                setCount(after);
                saveCount(after);
                setSecondUpgraded(true);
                saveSecondUpgraded(true);
                updateMessage(after);
              } }
          ]
        );
      }
    }
  }, [count, upgraded, secondUpgraded, secondUpgradePromptShown]);

  function addOne() {
    const increment = secondUpgraded ? 10 : upgraded ? 5 : 1;
    const newCount = count + increment;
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
        setUpgraded(false);
        saveUpgraded(false);
      setSecondUpgraded(false);
      saveSecondUpgraded(false);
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
            setUpgraded(false);
            saveUpgraded(false);
            setSecondUpgraded(false);
            saveSecondUpgraded(false);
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
      <Image
        source={require("../assets/images/icon.png")}
        accessibilityLabel={"Logo"}
        style={{ width: 180, height: 180 }}
        ></Image>
      <Text style={styles.number}>{count} {count === 1 ? "Click" : "Clicks"}</Text>

      {message ? <Text style={styles.message}>{message}</Text> : null}

      <View style={styles.buttons}>
        {upgraded ? (
          <Pressable onPress={addOne} accessibilityLabel="Upgraded Button">
            <Image source={require('../assets/images/UPD.jpg')} accessibilityLabel="Upgraded Button Image" contentFit="contain" style={styles.upgradedImage} />
          </Pressable>
        ) : (
          <Button title="Click" onPress={addOne} />
        )}
        <Button title="Reset" onPress={reset} color="red" />
      </View>

      {/* Show upgrade image prompt button when eligible and not yet upgraded */}
      {count >= 1000 && !upgraded ? (
        <Pressable
          onPress={() => {
            if (Platform.OS === 'web') {
              if (window.confirm("Congrats, would you like to upgrade your button?")) {
                setUpgraded(true);
                saveUpgraded(true);
              }
            } else {
              Alert.alert(
                "Congrats!",
                "Would you like to upgrade your button?",
                [
                  { text: "No", onPress: () => {}, style: "cancel" },
                  { text: "Yes", onPress: () => { setUpgraded(true); saveUpgraded(true); } }
                ]
              );
            }
          }}
          style={{ marginTop: 12 }}
        >
          <Image
            source={require('../assets/images/UPD.jpg')}
            accessibilityLabel="Upgrade Offer"
            contentFit="contain"
            style={styles.upgradeOfferImage}
          />
        </Pressable>
      ) : null}

      <View style={styles.cornerLinks}>
        <Pressable 
          onPress={openReactNative}
          accessibilityLabel="Built with React Native"
        >
          <Text style={styles.builtWithText}>Built with React Native</Text>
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
        <Text>© 2026 Owen Baarck</Text>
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

  upgradedImage: {
    width: 360,
    height: 200,
    borderRadius: 12,
  },

  upgradeOfferImage: {
    width: 320,
    height: 160,
    borderRadius: 8,
  },
});
