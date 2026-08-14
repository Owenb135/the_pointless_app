import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState, useRef } from "react";
import { Button, StyleSheet, Text, View, Linking, Pressable, Alert, Platform, ScrollView, Modal, TextInput, TouchableOpacity } from "react-native";
import {Image} from "expo-image";
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
export default function Index() {
  const [count, setCount] = useState<bigint>(0n);
  const [message, setMessage] = useState<string>("");

  // Numeric upgrade level: 0 = base (1 click), 1 => 10x, 2 => 100x, etc.
  const [upgradeLevel, setUpgradeLevel] = useState<number>(0);
  // Track which target level prompt has been shown to avoid repeated prompts
  const [promptShownForLevel, setPromptShownForLevel] = useState<number>(-1);
  // auto-upgrade toggle
  const [autoUpgrade, setAutoUpgrade] = useState<boolean>(false);

  const STORAGE_KEY = "click_count";
  const UPGRADE_LEVEL_KEY = "upgrade_level";
  const AUTO_UPGRADE_KEY = "auto_upgrade";
  const BASE_UPGRADE_COST = 500n; // original cost for first paid upgrade (BigInt)
  const THRESHOLD_STEP = 1000n; // offer every N clicks (BigInt)
  // External hosted music URL (direct MP3 download) — GitHub Releases asset
  const MUSIC_URL = 'https://github.com/Owenb135/the_pointless_app/releases/download/v1.0.0/music.mp3';

  // Load saved count and upgrade state on start
  useEffect(() => {
    loadCount();
  }, []);

  async function loadCount() {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved !== null) {
        try {
          setCount(BigInt(saved));
        } catch (e) {
          // fallback if stored as a number string
          setCount(BigInt(parseInt(saved, 10)));
        }
      }
      const savedLevel = await AsyncStorage.getItem(UPGRADE_LEVEL_KEY);
      if (savedLevel !== null) {
        const lvl = parseInt(savedLevel, 10) || 0;
        setUpgradeLevel(lvl);
      }
      const savedAuto = await AsyncStorage.getItem(AUTO_UPGRADE_KEY);
      if (savedAuto !== null) {
        setAutoUpgrade(savedAuto === 'true');
      }
    } catch (e) {
      console.log("Failed to load state");
    }
  }

  async function saveCount(newCount: bigint) {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, newCount.toString());
    } catch (e) {
      console.log("Failed to save count");
    }
  }

  async function saveUpgradeLevel(lvl: number) {
    try {
      await AsyncStorage.setItem(UPGRADE_LEVEL_KEY, lvl.toString());
    } catch (e) {
      console.log("Failed to save upgrade level");
    }
  }

  async function saveAutoUpgrade(flag: boolean) {
    try {
      await AsyncStorage.setItem(AUTO_UPGRADE_KEY, flag ? 'true' : 'false');
    } catch (e) {
      console.log('Failed to save auto-upgrade');
    }
  }

  function updateMessage(value: bigint) {
    if (value >= 10000n) {
      setMessage("🏆 You are the best!");
    } else if (value >= 5000n) {
      setMessage("AMAZING");
    } else if (value >= 110n) {
      setMessage("📀 1 more DVD");
    } else if (value >= 100n) {
      setMessage("📀 DVD");
    } else if (value >= 1n) {
      setMessage("Careful little one!");
    } else {
      setMessage("");
    }
  }

  // Generalized prompt for the next upgrade level (every THRESHOLD_STEP clicks)
  useEffect(() => {
    const nextLevel = upgradeLevel + 1;
    const nextLevelBig = BigInt(nextLevel);
    const threshold = THRESHOLD_STEP * nextLevelBig;
    const cost = BASE_UPGRADE_COST * (2n ** (nextLevelBig - 1n)); // cost doubles each level (BigInt)

    // Auto-upgrade: buy as many levels as affordable meeting their thresholds
    if (autoUpgrade) {
      let currLevel = upgradeLevel;
      let currCount = count;
      let bought = 0;
      while (true) {
        const nl = currLevel + 1;
        const nlBig = BigInt(nl);
        const thr = THRESHOLD_STEP * nlBig;
        const cst = BASE_UPGRADE_COST * (2n ** (nlBig - 1n));
        if (currCount >= thr && currCount >= cst) {
          currCount = currCount - cst;
          currLevel = nl;
          bought++;
          continue;
        }
        break;
      }
      if (bought > 0) {
        setCount(currCount);
        saveCount(currCount);
        setUpgradeLevel(currLevel);
        saveUpgradeLevel(currLevel);
        updateMessage(currCount);
      }
      return; // don't fall through to prompt UI when auto-upgrading
    }

    // Only prompt if user has reached the threshold AND can afford the cost
    if (count >= threshold && count >= cost && promptShownForLevel < nextLevel) {
      const doUpgrade = () => {
        const after = count - cost;
        setCount(after);
        saveCount(after);
        setUpgradeLevel(nextLevel);
        saveUpgradeLevel(nextLevel);
        updateMessage(after);
        // mark as prompted only after purchase so cancelling doesn't block future prompts
        setPromptShownForLevel(nextLevel);
      };

      const promptText = `Upgrade clicks-per-click by 10× (level ${nextLevel}) for a cost of ${cost.toString()} clicks?`;

      if (Platform.OS === 'web') {
        if (window.confirm(promptText)) {
          doUpgrade();
        }
        // do NOT set promptShownForLevel here on cancel
      } else {
        Alert.alert(
            'Upgrade Available',
            promptText,
            [
              { text: 'No', onPress: () => {}, style: 'cancel' },
              { text: 'Yes', onPress: doUpgrade }
            ]
        );
      }
    }
  }, [count, upgradeLevel, promptShownForLevel, autoUpgrade]);

  function addOne() {
    // clicks per click = 10^upgradeLevel (1, 10, 100, ...)
    const increment = 10n ** BigInt(upgradeLevel);
    const newCount = count + increment;
    setCount(newCount);
    saveCount(newCount);
    updateMessage(newCount);
  }

  function reset() {
    if (Platform.OS === 'web') {
      if (window.confirm("Are you sure you want to reset your count to 0?")) {
        setCount(0n);
        setMessage("");
        saveCount(0n);
        setUpgradeLevel(0);
        saveUpgradeLevel(0);
        setPromptShownForLevel(-1);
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
                setCount(0n);
                setMessage("");
                saveCount(0n);
                setUpgradeLevel(0);
                saveUpgradeLevel(0);
                setPromptShownForLevel(-1);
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

  // Insert zero-width spaces to allow long digit strings to wrap across lines.
  function formatCountForDisplay(cnt: bigint, groupSize = 12): string {
    const s = cnt.toString();
    if (s.length <= groupSize) return s;
    const parts: string[] = [];
    for (let i = s.length; i > 0; i -= groupSize) {
      const start = Math.max(0, i - groupSize);
      parts.unshift(s.slice(start, i));
    }
    // join with zero-width space so text can wrap between groups
    return parts.join('\u200B');
  }

  // Music player states and refs
  const [musicCode, setMusicCode] = useState<string | null>(null);
  const [showCodeModal, setShowCodeModal] = useState<boolean>(false);
  const [codeInput, setCodeInput] = useState<string>("");
  const soundRef = useRef<any>(null);
  useEffect(() => {
    async function loadOrGenerate() {
      try {
        const saved = await AsyncStorage.getItem('music_code');
        if (saved) {
          setMusicCode(saved);
        } else {
          const gen = '5831';
          await AsyncStorage.setItem('music_code', gen);
          setMusicCode(gen);
        }
      } catch (e) {
        console.log('Failed to load/generate music code');
      }
    }
    loadOrGenerate();
  }, []);

  async function playMusicFile() {
    try {
      // Web: attempt to stream directly from the remote MP3 URL
      if (Platform.OS === 'web') {
        try {
          const { sound } = await Audio.Sound.createAsync({ uri: MUSIC_URL });
          soundRef.current = sound;
          await sound.playAsync();
          return;
        } catch (e) {
          console.log('Web streaming failed, falling back to opening URL', e);
          await Linking.openURL(MUSIC_URL);
          return;
        }
      }

      // Native: download into the app cache and play from local file so user isn't redirected
      const localFileName = 'music.mp3';
      const localUri = FileSystem.cacheDirectory + localFileName;

      async function downloadWithDriveFix(url: string, dest: string) {
        // Try a normal download first
        try {
          await FileSystem.downloadAsync(url, dest);
          const infoAfter = await FileSystem.getInfoAsync(dest);
          // If the downloaded file is tiny, it's likely an HTML warning page from Drive
          if (infoAfter.exists && infoAfter.size && infoAfter.size < 4096) {
            // Fetch the HTML and try to extract a confirm token
            const resp = await fetch(url);
            const text = await resp.text();
            const m = text.match(/confirm=([0-9A-Za-z_\-]+)/);
            if (m && m[1]) {
              const confirm = m[1];
              const downloadUrl = url.includes('?') ? `${url}&confirm=${confirm}` : `${url}?confirm=${confirm}`;
              await FileSystem.downloadAsync(downloadUrl, dest);
            }
          }
          return;
        } catch (err) {
          // Fallback: try to fetch HTML and look for confirm token, then re-download
          try {
            const resp = await fetch(url);
            const text = await resp.text();
            const m = text.match(/confirm=([0-9A-Za-z_\-]+)/);
            if (m && m[1]) {
              const confirm = m[1];
              const downloadUrl = url.includes('?') ? `${url}&confirm=${confirm}` : `${url}?confirm=${confirm}`;
              await FileSystem.downloadAsync(downloadUrl, dest);
              return;
            }
          } catch (e2) {
            throw err; // rethrow original
          }
          throw err;
        }
      }

      const info = await FileSystem.getInfoAsync(localUri);
      if (!info.exists) {
        // download the remote MP3 to cache (handles Google Drive confirm page)
        await downloadWithDriveFix(MUSIC_URL, localUri);
      }

      // Play from cached file
      if (soundRef.current) {
        if (typeof soundRef.current.replayAsync === 'function') {
          await soundRef.current.replayAsync();
          return;
        }
        if (typeof soundRef.current.playAsync === 'function') {
          await soundRef.current.playAsync();
          return;
        }
      }

      const { sound } = await Audio.Sound.createAsync({ uri: localUri });
      soundRef.current = sound;
      await sound.playAsync();
    } catch (e) {
      console.log('Failed to play music', e);
      if (Platform.OS === 'web') window.alert('Failed to play music');
      else Alert.alert('Playback error', 'Failed to play music');
    }
  }

  async function stopMusic() {
    try {
      if (!soundRef.current) return;
      if (typeof soundRef.current.stopAsync === 'function') await soundRef.current.stopAsync();
      if (typeof soundRef.current.unloadAsync === 'function') await soundRef.current.unloadAsync();
      soundRef.current = null;
    } catch (e) {
      console.log('Failed to stop music', e);
    }
  }

  function openMusicPrompt() {
    if (Platform.OS === 'web') {
      const entry = window.prompt('Enter 4-digit music code:');
      if (entry && musicCode && entry === musicCode) {
        playMusicFile();
      } else if (entry) {
        if (Platform.OS === 'web') window.alert('Incorrect code');
        else Alert.alert('Incorrect', 'Incorrect code');
      }
      return;
    }
    setCodeInput('');
    setShowCodeModal(true);
  }

  const submitMusicCode = () => {
    if (codeInput && musicCode && codeInput === musicCode) {
      setShowCodeModal(false);
      playMusicFile();
    } else {
      Alert.alert('Incorrect', 'Incorrect code');
    }
  };

  return (
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.inner} style={{ flex: 1, backgroundColor: 'transparent' }}>
          <Text style={styles.title}>The Pointless App</Text>
          <Image
              source={require("../assets/images/icon.png")}
              accessibilityLabel={"Logo"}
              style={{ width: 180, height: 180 }}
          />
          <Text style={styles.number}>{formatCountForDisplay(count)} {count === 1n ? "Click" : "Clicks"}</Text>

          {message ? <Text style={styles.message}>{message}</Text> : null}

          <View style={styles.buttons}>
            {upgradeLevel >= 1 ? (
                <Pressable onPress={addOne} accessibilityLabel="Upgraded Button">
                  <Image source={require('../assets/images/UPD.jpg')} accessibilityLabel="Upgraded Button Image" contentFit="contain" style={styles.upgradedImage} />
                </Pressable>
            ) : (
                <Button title="Click" onPress={addOne} />
            )}
            <View style={{ height: 12 }} />
            <Button title="Reset" onPress={reset} color="red" />
          </View>

          {/* Show upgrade image prompt button when eligible (visual offer) */}

          {(() => {
            const nextLevel = upgradeLevel + 1;
            const nextLevelBig = BigInt(nextLevel);
            const threshold = THRESHOLD_STEP * nextLevelBig;
            const cost = BASE_UPGRADE_COST * (2n ** (nextLevelBig - 1n));
            if (count >= threshold && count >= cost && promptShownForLevel < nextLevel) {
              return (
                  <Pressable
                      onPress={() => {
                        // same prompt flow as the effect; allow tapping image to trigger purchase
                        const promptText = `Upgrade clicks-per-click by 10× (level ${nextLevel}) for a cost of ${cost.toString()} clicks?`;
                        const doUpgrade = () => {
                          const after = count >= cost ? count - cost : 0n;
                          setCount(after);
                          saveCount(after);
                          setUpgradeLevel(nextLevel);
                          saveUpgradeLevel(nextLevel);
                          updateMessage(after);
                          setPromptShownForLevel(nextLevel);
                        };

                        if (count < cost) {
                          if (Platform.OS === 'web') {
                            window.alert('Not enough clicks to purchase upgrade.');
                          } else {
                            Alert.alert('Not enough clicks', 'You do not have enough clicks to purchase this upgrade.');
                          }
                          return;
                        }

                        if (Platform.OS === 'web') {
                          if (window.confirm(promptText)) {
                            doUpgrade();
                          }
                          // do NOT set promptShownForLevel on cancel
                        } else {
                          Alert.alert('Upgrade Offer', promptText, [
                            { text: 'No', onPress: () => {}, style: 'cancel' },
                            { text: 'Yes', onPress: doUpgrade }
                          ]);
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
              );
            }
            return null;
          })()}
        </ScrollView>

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

          <Pressable onPress={() => { const next = !autoUpgrade; setAutoUpgrade(next); saveAutoUpgrade(next); }} style={[styles.autoUpgradeButton, { marginLeft: 12 }]} accessibilityLabel="Toggle auto upgrade">
            <Text style={styles.autoUpgradeText}>Auto-Upgrades: {autoUpgrade ? 'On' : 'Off'}</Text>
          </Pressable>

          <Pressable onPress={openMusicPrompt} style={[styles.autoUpgradeButton, { marginLeft: 12 }]} accessibilityLabel="Play music">
            <Text style={styles.autoUpgradeText}>Play music</Text>
          </Pressable>

          <Pressable onPress={() => { stopMusic(); }} style={[styles.autoUpgradeButton, { marginLeft: 12 }]} accessibilityLabel="Stop music">
            <Text style={styles.autoUpgradeText}>Stop music</Text>
          </Pressable>

          <Text style={styles.cr}>© 2026 Owenb135</Text>
        </View>

        <Modal visible={showCodeModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Enter 4-digit code</Text>
              <TextInput value={codeInput} onChangeText={setCodeInput} keyboardType="number-pad" maxLength={4} style={styles.codeInput} />
              <View style={{ flexDirection: 'row' }}>
                <TouchableOpacity onPress={() => setShowCodeModal(false)} style={[styles.modalButton, { marginRight: 12 }]}>
                  <Text>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={submitMusicCode} style={styles.modalButton}>
                  <Text>Submit</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "lightblue",
  },
  cr : {
    marginLeft: 3,
    fontSize: 13,
  },

  title: {
    fontSize: 40,
    marginBottom: 20,
    fontWeight: "bold",
  },

  number: {
    fontSize: 36,
    marginBottom: 10,
    fontWeight: "bold",
    textAlign: 'center',
    flexWrap: 'wrap',
    width: '90%'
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
    // spacing handled by child margins
    marginVertical: 12,
  },

  cornerLinks: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },

  builtWithText: {
    color: '#333',
    fontSize: 12,
    fontWeight: '500',
    textDecorationLine: 'underline',
    marginRight: 2,
  },

  githubButton: {
    padding: 8,
    backgroundColor: '#333',
    borderRadius: 8,
    marginLeft: 12,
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

  inner: {
    alignItems: 'center',
    width: '100%',
    paddingVertical: 24,
  },

  autoUpgradeButton: {
    padding: 8,
    backgroundColor: '#0b7',
    borderRadius: 8,
  },

  autoUpgradeText: {
    color: '#003',
    fontSize: 12,
    fontWeight: '600',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalContent: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    width: '80%',
    alignItems: 'center',
  },

  modalTitle: {
    fontSize: 18,
    marginBottom: 12,
    fontWeight: '700',
  },

  codeInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    width: '60%',
    padding: 8,
    textAlign: 'center',
    marginBottom: 12,
  },

  modalButton: {
    padding: 8,
    backgroundColor: '#eee',
    borderRadius: 8,
    marginHorizontal: 6,
  },
});
