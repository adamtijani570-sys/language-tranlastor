
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Modal,
  FlatList,
  Switch,
  Alert,
  ActivityIndicator,
  Share as NativeShare,
} from "react-native";

import { Country, State } from "country-state-city";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Speech from "expo-speech";
import * as Clipboard from "expo-clipboard";
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from "expo-speech-recognition";

import {
  Languages,
  ArrowLeftRight,
  ChevronDown,
  Mic,
  Volume2,
  Copy,
  Star,
  Clock,
  Settings,
  Sparkles,
  X,
  Globe,
  Search,
  MapPin,
  Check,
  Trash2,
  Moon,
  Sun,
  VolumeX,
  History as HistoryIcon,
  Share2,
  MessageCircle,
} from "lucide-react-native";

export default function App() {
  const [sourceLanguage, setSourceLanguage] = useState("English");
  const [targetLanguage, setTargetLanguage] = useState("French");
  const [inputText, setInputText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationError, setTranslationError] = useState("");
  const [activeTab, setActiveTab] = useState("Translate");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [languagePicker, setLanguagePicker] = useState<"source" | "target" | null>(null);
  const [languageSearch, setLanguageSearch] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState("");
  const [speechRate, setSpeechRate] = useState(0.9);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [storageReady, setStorageReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  const languages = [
    { name: "Afrikaans", code: "af", locale: "af-ZA" }, { name: "Albanian", code: "sq", locale: "sq-AL" },
    { name: "Amharic", code: "am", locale: "am-ET" }, { name: "Arabic", code: "ar", locale: "ar-SA" },
    { name: "Armenian", code: "hy", locale: "hy-AM" }, { name: "Azerbaijani", code: "az", locale: "az-AZ" },
    { name: "Basque", code: "eu", locale: "eu-ES" }, { name: "Bengali", code: "bn", locale: "bn-BD" },
    { name: "Bosnian", code: "bs", locale: "bs-BA" }, { name: "Bulgarian", code: "bg", locale: "bg-BG" },
    { name: "Catalan", code: "ca", locale: "ca-ES" }, { name: "Chinese (Simplified)", code: "zh-CN", locale: "zh-CN" },
    { name: "Chinese (Traditional)", code: "zh-TW", locale: "zh-TW" }, { name: "Croatian", code: "hr", locale: "hr-HR" },
    { name: "Czech", code: "cs", locale: "cs-CZ" }, { name: "Danish", code: "da", locale: "da-DK" },
    { name: "Dutch", code: "nl", locale: "nl-NL" }, { name: "English", code: "en", locale: "en-US" },
    { name: "Estonian", code: "et", locale: "et-EE" }, { name: "Filipino", code: "tl", locale: "fil-PH" },
    { name: "Finnish", code: "fi", locale: "fi-FI" }, { name: "French", code: "fr", locale: "fr-FR" },
    { name: "Galician", code: "gl", locale: "gl-ES" }, { name: "Georgian", code: "ka", locale: "ka-GE" },
    { name: "German", code: "de", locale: "de-DE" }, { name: "Greek", code: "el", locale: "el-GR" },
    { name: "Gujarati", code: "gu", locale: "gu-IN" }, { name: "Haitian Creole", code: "ht", locale: "ht-HT" },
    { name: "Hausa", code: "ha", locale: "ha-NG" }, { name: "Hebrew", code: "he", locale: "he-IL" },
    { name: "Hindi", code: "hi", locale: "hi-IN" }, { name: "Hungarian", code: "hu", locale: "hu-HU" },
    { name: "Icelandic", code: "is", locale: "is-IS" }, { name: "Igbo", code: "ig", locale: "ig-NG" },
    { name: "Indonesian", code: "id", locale: "id-ID" }, { name: "Irish", code: "ga", locale: "ga-IE" },
    { name: "Italian", code: "it", locale: "it-IT" }, { name: "Japanese", code: "ja", locale: "ja-JP" },
    { name: "Javanese", code: "jv", locale: "jv-ID" }, { name: "Kannada", code: "kn", locale: "kn-IN" },
    { name: "Kazakh", code: "kk", locale: "kk-KZ" }, { name: "Khmer", code: "km", locale: "km-KH" },
    { name: "Korean", code: "ko", locale: "ko-KR" }, { name: "Kurdish", code: "ku", locale: "ku-TR" },
    { name: "Lao", code: "lo", locale: "lo-LA" }, { name: "Latvian", code: "lv", locale: "lv-LV" },
    { name: "Lithuanian", code: "lt", locale: "lt-LT" }, { name: "Macedonian", code: "mk", locale: "mk-MK" },
    { name: "Malagasy", code: "mg", locale: "mg-MG" }, { name: "Malay", code: "ms", locale: "ms-MY" },
    { name: "Malayalam", code: "ml", locale: "ml-IN" }, { name: "Maltese", code: "mt", locale: "mt-MT" },
    { name: "Maori", code: "mi", locale: "mi-NZ" }, { name: "Marathi", code: "mr", locale: "mr-IN" },
    { name: "Mongolian", code: "mn", locale: "mn-MN" }, { name: "Myanmar (Burmese)", code: "my", locale: "my-MM" },
    { name: "Nepali", code: "ne", locale: "ne-NP" }, { name: "Norwegian", code: "no", locale: "nb-NO" },
    { name: "Odia", code: "or", locale: "or-IN" }, { name: "Pashto", code: "ps", locale: "ps-AF" },
    { name: "Persian", code: "fa", locale: "fa-IR" }, { name: "Polish", code: "pl", locale: "pl-PL" },
    { name: "Portuguese", code: "pt", locale: "pt-PT" }, { name: "Punjabi", code: "pa", locale: "pa-IN" },
    { name: "Romanian", code: "ro", locale: "ro-RO" }, { name: "Russian", code: "ru", locale: "ru-RU" },
    { name: "Serbian", code: "sr", locale: "sr-RS" }, { name: "Sesotho", code: "st", locale: "st-ZA" },
    { name: "Sinhala", code: "si", locale: "si-LK" }, { name: "Slovak", code: "sk", locale: "sk-SK" },
    { name: "Slovenian", code: "sl", locale: "sl-SI" }, { name: "Somali", code: "so", locale: "so-SO" },
    { name: "Spanish", code: "es", locale: "es-ES" }, { name: "Sundanese", code: "su", locale: "su-ID" },
    { name: "Swahili", code: "sw", locale: "sw-KE" }, { name: "Swedish", code: "sv", locale: "sv-SE" },
    { name: "Tamil", code: "ta", locale: "ta-IN" }, { name: "Telugu", code: "te", locale: "te-IN" },
    { name: "Thai", code: "th", locale: "th-TH" }, { name: "Turkish", code: "tr", locale: "tr-TR" },
    { name: "Ukrainian", code: "uk", locale: "uk-UA" }, { name: "Urdu", code: "ur", locale: "ur-PK" },
    { name: "Uzbek", code: "uz", locale: "uz-UZ" }, { name: "Vietnamese", code: "vi", locale: "vi-VN" },
    { name: "Welsh", code: "cy", locale: "cy-GB" }, { name: "Yoruba", code: "yo", locale: "yo-NG" },
    { name: "Zulu", code: "zu", locale: "zu-ZA" },
  ];

  const dark = isDarkMode;
  const palette = dark
    ? { background: "#0F172A", surface: "#1E293B", text: "#F8FAFC", muted: "#CBD5E1", border: "#334155", soft: "#064E3B" }
    : { background: "#F8FAFC", surface: "#FFFFFF", text: "#0F172A", muted: "#64748B", border: "#E2E8F0", soft: "#ECFDF5" };

  useEffect(() => {
    (async () => {
      try {
        const [savedHistory, savedFavorites, savedTheme, savedRate, savedAutoSpeak] = await Promise.all([
          AsyncStorage.getItem("translator_history"), AsyncStorage.getItem("translator_favorites"),
          AsyncStorage.getItem("translator_dark_mode"), AsyncStorage.getItem("translator_speech_rate"),
          AsyncStorage.getItem("translator_auto_speak"),
        ]);
        if (savedHistory) setHistory(JSON.parse(savedHistory));
        if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
        if (savedTheme !== null) setIsDarkMode(savedTheme === "true");
        if (savedRate) setSpeechRate(Number(savedRate));
        if (savedAutoSpeak !== null) setAutoSpeak(savedAutoSpeak === "true");
      } catch (error) { console.warn("Could not load saved app data", error); }
      finally { setStorageReady(true); }
    })();
  }, []);

  useEffect(() => { if (storageReady) AsyncStorage.setItem("translator_history", JSON.stringify(history)).catch(() => {}); }, [history, storageReady]);
  useEffect(() => { if (storageReady) AsyncStorage.setItem("translator_favorites", JSON.stringify(favorites)).catch(() => {}); }, [favorites, storageReady]);
  useEffect(() => { if (storageReady) AsyncStorage.setItem("translator_dark_mode", String(isDarkMode)).catch(() => {}); }, [isDarkMode, storageReady]);
  useEffect(() => { if (storageReady) AsyncStorage.setItem("translator_speech_rate", String(speechRate)).catch(() => {}); }, [speechRate, storageReady]);
  useEffect(() => { if (storageReady) AsyncStorage.setItem("translator_auto_speak", String(autoSpeak)).catch(() => {}); }, [autoSpeak, storageReady]);

  // Show the branded welcome screen on every fresh app launch, after saved settings load.
  useEffect(() => {
    if (!storageReady) return;
    const splashTimer = setTimeout(() => setShowSplash(false), 1700);
    return () => clearTimeout(splashTimer);
  }, [storageReady]);

  useSpeechRecognitionEvent("start", () => setIsListening(true));
  useSpeechRecognitionEvent("end", () => setIsListening(false));
  useSpeechRecognitionEvent("result", (event) => {
    const transcript = event.results?.[0]?.transcript;
    if (transcript) setInputText(transcript);
  });
  useSpeechRecognitionEvent("error", (event) => {
    setIsListening(false);
    setSpeechError(event.message || `Speech recognition error: ${event.error}`);
  });

  // World Explorer state
  const countries = useMemo(
    () => Country.getAllCountries().sort((a, b) => a.name.localeCompare(b.name)),
    []
  );
  const [selectedCountry, setSelectedCountry] = useState(
    () => Country.getCountryByCode("NG") || Country.getAllCountries()[0]
  );
  const [countrySearch, setCountrySearch] = useState("");
  const [stateSearch, setStateSearch] = useState("");
  const [showCountryList, setShowCountryList] = useState(false);
  const [localTime, setLocalTime] = useState("");

  const countryStates = useMemo(
    () => (selectedCountry ? State.getStatesOfCountry(selectedCountry.isoCode) : []),
    [selectedCountry]
  );

  const filteredCountries = useMemo(() => {
    const query = countrySearch.trim().toLowerCase();
    return countries.filter((country) =>
      country.name.toLowerCase().includes(query)
    );
  }, [countries, countrySearch]);

  const filteredStates = useMemo(() => {
    const query = stateSearch.trim().toLowerCase();
    return countryStates.filter((state) =>
      state.name.toLowerCase().includes(query)
    );
  }, [countryStates, stateSearch]);

  useEffect(() => {
    if (!selectedCountry) return;

    const timezone = selectedCountry.timezones?.[0]?.zoneName;
    const updateTime = () => {
      try {
        setLocalTime(
          timezone
            ? new Intl.DateTimeFormat("en-US", {
                timeZone: timezone,
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: true,
              }).format(new Date())
            : "Timezone unavailable"
        );
      } catch {
        setLocalTime("Timezone unavailable");
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [selectedCountry]);

  const swapLanguages = () => {
    setSourceLanguage(targetLanguage);
    setTargetLanguage(sourceLanguage);
    setInputText(translatedText);
    setTranslatedText(inputText);
    setTranslationError("");
  };

  const selectedSource = languages.find((item) => item.name === sourceLanguage) || languages[17];
  const selectedTarget = languages.find((item) => item.name === targetLanguage) || languages.find((item) => item.name === "French")!;

  const translateText = async () => {
    const textToTranslate = inputText.trim();
    if (!textToTranslate) { setTranslationError("Please enter some text to translate."); setTranslatedText(""); return; }
    if (selectedSource.code === selectedTarget.code) { setTranslationError("Choose two different languages to translate."); return; }

    try {
      setIsTranslating(true); setTranslationError(""); setTranslatedText("");
      // MyMemory has a request-size limit, so split long input into smaller chunks.
      const chunks: string[] = [];
      let remaining = textToTranslate;
      while (remaining.length > 430) {
        let splitAt = remaining.lastIndexOf(" ", 430);
        if (splitAt < 180) splitAt = 430;
        chunks.push(remaining.slice(0, splitAt));
        remaining = remaining.slice(splitAt).trimStart();
      }
      if (remaining) chunks.push(remaining);
      const translatedChunks: string[] = [];
      for (const chunk of chunks) {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}&langpair=${selectedSource.code}|${selectedTarget.code}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error("The translation service is unavailable. Please try again.");
        const data = await response.json();
        const result = data?.responseData?.translatedText;
        if (Number(data?.responseStatus) !== 200 || !result) {
          throw new Error(data?.responseDetails || `The service could not translate this text into ${targetLanguage}. Try another language pair.`);
        }
        translatedChunks.push(String(result).replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">"));
      }
      const resultText = translatedChunks.join(" ");
      setTranslatedText(resultText);
      const record = { id: `${Date.now()}`, sourceLanguage, targetLanguage, inputText: textToTranslate, translatedText: resultText, createdAt: new Date().toISOString() };
      setHistory((previous) => [record, ...previous].slice(0, 100));
      if (autoSpeak) Speech.speak(resultText, { language: selectedTarget.locale, rate: speechRate });
    } catch (error) {
      setTranslationError(error instanceof Error ? error.message : "Translation failed. Check your internet connection.");
    } finally { setIsTranslating(false); }
  };

  const toggleFavorite = () => {
    if (!inputText.trim() || !translatedText.trim()) { Alert.alert("Nothing to save", "Translate some text before adding it to Favorites."); return; }
    const existing = favorites.some((item) => item.inputText === inputText.trim() && item.translatedText === translatedText && item.sourceLanguage === sourceLanguage && item.targetLanguage === targetLanguage);
    if (existing) {
      setFavorites((previous) => previous.filter((item) => !(item.inputText === inputText.trim() && item.translatedText === translatedText && item.sourceLanguage === sourceLanguage && item.targetLanguage === targetLanguage)));
    } else {
      setFavorites((previous) => [{ id: `${Date.now()}`, sourceLanguage, targetLanguage, inputText: inputText.trim(), translatedText, createdAt: new Date().toISOString() }, ...previous]);
    }
  };

  const isCurrentFavorite = favorites.some((item) => item.inputText === inputText.trim() && item.translatedText === translatedText && item.sourceLanguage === sourceLanguage && item.targetLanguage === targetLanguage);
  const openRecord = (item: any) => { setSourceLanguage(item.sourceLanguage); setTargetLanguage(item.targetLanguage); setInputText(item.inputText); setTranslatedText(item.translatedText); setTranslationError(""); setActiveTab("Translate"); };
  const startListening = async () => {
    try {
      setSpeechError("");
      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) { setSpeechError("Microphone permission was not granted. Enable it in your phone settings."); return; }
      ExpoSpeechRecognitionModule.start({ lang: selectedSource.locale, interimResults: true, continuous: false, maxAlternatives: 1 });
    } catch (error) { setSpeechError(error instanceof Error ? error.message : "Could not start the microphone."); }
  };
  const speakTranslation = () => {
    if (!translatedText) { Alert.alert("No translation", "Translate some text first."); return; }
    Speech.stop();
    Speech.speak(translatedText, { language: selectedTarget.locale, rate: speechRate, onError: () => Alert.alert("Speech unavailable", "This voice may not be installed on your phone.") });
  };
  const shareTranslation = async () => {
    if (!translatedText) return;
    await NativeShare.share({ message: `${sourceLanguage}: ${inputText}\n\n${targetLanguage}: ${translatedText}` });
  };

  const copyTranslation = async () => {
    if (!translatedText.trim()) {
      Alert.alert("Nothing to copy", "Translate some text first.");
      return;
    }
    try {
      await Clipboard.setStringAsync(translatedText);
      Alert.alert("Copied successfully!", "Your translation is now on the clipboard.");
    } catch {
      Alert.alert("Copy failed", "Please try copying the translation again.");
    }
  };
  const clearHistory = () => Alert.alert("Clear history?", "This will permanently remove all saved translation history.", [{ text: "Cancel", style: "cancel" }, { text: "Clear", style: "destructive", onPress: () => setHistory([]) }]);
  const clearFavorites = () => Alert.alert("Clear favorites?", "This will permanently remove all saved favorites.", [{ text: "Cancel", style: "cancel" }, { text: "Clear", style: "destructive", onPress: () => setFavorites([]) }]);

  if (!storageReady || showSplash) {
    return (
      <SafeAreaView style={styles.splashScreen}>
        <StatusBar barStyle="light-content" backgroundColor="#101B4D" />
        <View style={styles.splashGlowOne} />
        <View style={styles.splashGlowTwo} />
        <View style={styles.splashLogoWrap}>
          <View style={styles.splashOrbit}>
            <Globe color="#FFFFFF" size={78} strokeWidth={1.7} />
            <View style={styles.splashBubbleOne}><MessageCircle color="#FFFFFF" size={25} fill="#4F46E5" /></View>
            <View style={styles.splashBubbleTwo}><MessageCircle color="#FFFFFF" size={20} fill="#2563EB" /></View>
          </View>
        </View>
        <Text style={styles.splashTitle}>LingoFlow</Text>
        <Text style={styles.splashSubtitle}>Connect beyond words</Text>
        <ActivityIndicator size="small" color="#C4B5FD" style={{ marginTop: 34 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.background }]}>
      <StatusBar barStyle={dark ? "light-content" : "dark-content"} backgroundColor={palette.background} />

      <View style={[styles.container, { backgroundColor: palette.background }]}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {activeTab === "Translate" ? (
            <>
          {/* HEADER */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Image
                source={require("./assets/real-logo.png")}
                style={styles.headerLogo}
                resizeMode="contain"
              />

              <View>
                <Text style={[styles.logoText, { color: palette.text }]}>LingoFlow</Text>
                <Text style={[styles.logoSubText, { color: dark ? "#6EE7B7" : "#059669" }]}>LANGUAGE TRANSLATOR</Text>
              </View>
            </View>

            <TouchableOpacity style={[styles.settingsButton, { backgroundColor: palette.surface, borderColor: palette.border }]} onPress={() => setActiveTab("Settings")}>
              <Settings color={palette.text} size={21} />
            </TouchableOpacity>
          </View>

          {/* WELCOME */}
          <View style={styles.welcome}>
            <View style={styles.welcomeTag}>
              <Sparkles size={14} color="#059669" />
              <Text style={[styles.welcomeTagText, { color: dark ? "#6EE7B7" : "#059669" }]}>BREAK LANGUAGE BARRIERS</Text>
            </View>

            <Text style={[styles.heading, { color: palette.text }]}>
              Understand the{"\n"}
              <Text style={[styles.headingGreen, { color: dark ? "#6EE7B7" : "#059669" }]}>world better.</Text>
            </Text>

            <Text style={[styles.description, { color: palette.muted }]}>
              Translate words and conversations effortlessly.
            </Text>
          </View>

          {/* LANGUAGE SELECTOR */}
          <View style={[styles.languageCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <View style={styles.languageRow}>
              <TouchableOpacity style={styles.languageButton} onPress={() => { setLanguageSearch(""); setLanguagePicker("source"); }}>
                <Text style={[styles.languageLabel, { color: palette.muted }]}>FROM</Text>
                <View style={styles.languageNameRow}>
                  <Text style={[styles.languageName, { color: palette.text }]}>{sourceLanguage}</Text>
                  <ChevronDown size={18} color="#64748B" />
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.swapButton}
                onPress={swapLanguages}
              >
                <ArrowLeftRight color="#FFFFFF" size={20} />
              </TouchableOpacity>

              <TouchableOpacity style={styles.languageButton} onPress={() => { setLanguageSearch(""); setLanguagePicker("target"); }}>
                <Text style={[styles.languageLabel, { color: palette.muted }]}>TO</Text>
                <View style={styles.languageNameRow}>
                  <Text style={[styles.languageName, { color: palette.text }]}>{targetLanguage}</Text>
                  <ChevronDown size={18} color="#64748B" />
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* INPUT CARD */}
          <View style={[styles.inputCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <View style={styles.cardHeader}>
              <Text style={[styles.cardTitle, { color: palette.text }]}>Your text</Text>

              <TouchableOpacity
                onPress={() => {
                  setInputText("");
                  setTranslatedText("");
                  setTranslationError("");
                }}
              >
                <X size={19} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={[styles.textInput, { color: palette.text }]}
              placeholder="Type something to translate..."
              placeholderTextColor="#94A3B8"
              multiline
              value={inputText}
              onChangeText={setInputText}
              textAlignVertical="top"
              maxLength={1000}
            />

            <View style={styles.inputFooter}>
              <Text style={[styles.characterCount, { color: palette.muted }]}>
                {inputText.length}/1000
              </Text>

              <TouchableOpacity style={[styles.micButton, { backgroundColor: dark ? "#263B63" : "#ECFDF5" }, isListening && { backgroundColor: "#FEE2E2" }]} onPress={() => isListening ? ExpoSpeechRecognitionModule.stop() : startListening()}>
                {isListening ? <ActivityIndicator color="#DC2626" /> : <Mic size={20} color="#059669" />}
              </TouchableOpacity>
            </View>
            {!!speechError && <Text style={styles.translationError}>{speechError}</Text>}
            {isListening && <Text style={{ color: "#059669", fontSize: 12, marginTop: 8 }}>Listening... speak now, then tap the microphone to stop.</Text>}
          </View>

          {/* TRANSLATE BUTTON */}
          <TouchableOpacity
            style={styles.translateButton}
            onPress={translateText}
            activeOpacity={0.85}
          >
            <Languages size={21} color="#FFFFFF" />
            <Text style={styles.translateButtonText}>
              {isTranslating ? "Translating..." : "Translate Now"}
            </Text>
            <ArrowLeftRight size={18} color="#FFFFFF" />
          </TouchableOpacity>

          {/* RESULT CARD */}
          <View style={[styles.resultCard, { backgroundColor: dark ? "#172554" : "#ECFDF5", borderColor: dark ? "#3730A3" : "#A7F3D0" }]}>
            <View style={styles.cardHeader}>
              <View>
                <Text style={[styles.resultLabel, { color: "#34D399" }]}>TRANSLATION</Text>
                <Text style={[styles.resultLanguage, { color: palette.text }]}>{targetLanguage}</Text>
              </View>

              <View style={styles.resultActions}>
                <TouchableOpacity style={[styles.actionButton, { backgroundColor: dark ? "#263B63" : "#FFFFFF" }]} onPress={speakTranslation}>
                  <Volume2 size={19} color="#059669" />
                </TouchableOpacity>

                <TouchableOpacity style={[styles.actionButton, { backgroundColor: dark ? "#263B63" : "#FFFFFF" }]} onPress={shareTranslation}>
                  <Share2 size={18} color="#059669" />
                </TouchableOpacity>
                {translatedText ? (
                  <TouchableOpacity style={[styles.actionButton, { backgroundColor: dark ? "#263B63" : "#FFFFFF" }]} onPress={copyTranslation} accessibilityLabel="Copy translation">
                    <Copy size={18} color={dark ? "#C4B5FD" : "#059669"} />
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>

            <Text style={[styles.resultText, { color: dark ? "#F8FAFC" : "#0F172A" }]}>
              {translatedText || "Your translation will appear here..."}
            </Text>
            {!!translationError && (
              <Text style={styles.translationError}>{translationError}</Text>
            )}

            <View style={styles.resultBottom}>
              <Text style={[styles.resultStatus, { color: "#34D399" }]}>
                {translatedText ? "Translation ready" : "Waiting for text"}
              </Text>

              <TouchableOpacity style={styles.favoriteButton} onPress={toggleFavorite}>
                <Star size={18} color={isCurrentFavorite ? "#D97706" : "#64748B"} fill={isCurrentFavorite ? "#FBBF24" : "transparent"} />
              </TouchableOpacity>
            </View>
          </View>

          {/* QUICK INFO */}
          <View style={[styles.infoCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
            <View style={[styles.infoIcon, { backgroundColor: dark ? "#263B63" : "#ECFDF5" }]}>
              <Languages color="#059669" size={21} />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={[styles.infoTitle, { color: palette.text }]}>Speak every language</Text>
              <Text style={[styles.infoDescription, { color: palette.muted }]}>
                Connect with people around the world with ease.
              </Text>
            </View>
          </View>

          <View style={{ height: 30 }} />
            </>
          ) : activeTab === "World" ? (
            <View style={styles.worldScreen}>
              <View style={styles.worldHeading}>
                <View style={styles.worldTag}>
                  <Globe size={15} color="#059669" />
                  <Text style={[styles.worldTagText, { color: dark ? "#6EE7B7" : "#059669" }]}>EXPLORE THE WORLD</Text>
                </View>
                <Text style={[styles.worldTitle, { color: palette.text }]}>
                  Discover <Text style={[styles.headingGreen, { color: dark ? "#6EE7B7" : "#059669" }]}>countries.</Text>
                </Text>
                <Text style={[styles.worldDescription, { color: palette.muted }]}>
                  Explore local time, currencies, country details and states around the world.
                </Text>
              </View>

              <View style={[styles.worldSearchCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                <Text style={[styles.worldSectionTitle, { color: palette.text }]}>Choose a country</Text>
                <View style={[styles.searchInputWrap, { backgroundColor: palette.background, borderColor: palette.border }]}>
                  <Search size={19} color="#94A3B8" />
                  <TextInput
                    style={[styles.countrySearchInput, { color: palette.text }]}
                    placeholder="Search countries..."
                    placeholderTextColor="#94A3B8"
                    value={countrySearch}
                    onChangeText={(value) => {
                      setCountrySearch(value);
                      setShowCountryList(true);
                    }}
                    onFocus={() => setShowCountryList(true)}
                  />
                  {!!countrySearch && (
                    <TouchableOpacity onPress={() => setCountrySearch("")}>
                      <X size={18} color="#94A3B8" />
                    </TouchableOpacity>
                  )}
                </View>

                {showCountryList && (
                  <View style={[styles.countryResults, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                    {filteredCountries.map((country) => (
                      <TouchableOpacity
                        key={country.isoCode}
                        style={[styles.countryResultItem, { borderBottomColor: palette.border }]}
                        onPress={() => {
                          setSelectedCountry(country);
                          setCountrySearch("");
                          setStateSearch("");
                          setShowCountryList(false);
                        }}
                      >
                        <Text style={styles.countryFlag}>{country.flag}</Text>
                        <Text style={[styles.countryResultName, { color: palette.text }]}>{country.name}</Text>
                        <Text style={[styles.countryCode, { color: palette.muted }]}>{country.isoCode}</Text>
                      </TouchableOpacity>
                    ))}
                    {filteredCountries.length === 0 && (
                      <Text style={[styles.emptyText, { color: palette.muted }]}>No country found.</Text>
                    )}
                  </View>
                )}
              </View>

              {selectedCountry && (
                <>
                  <View style={[styles.countryHeroCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                    <View style={styles.countryHeroTop}>
                      <View style={[styles.countryFlagBox, { backgroundColor: dark ? "#263B63" : "#ECFDF5" }]}>
                        <Text style={styles.largeFlag}>{selectedCountry.flag}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.countryEyebrow, { color: "#34D399" }]}>SELECTED COUNTRY</Text>
                        <Text style={[styles.selectedCountryName, { color: palette.text }]}>
                          {selectedCountry.name}
                        </Text>
                        <Text style={[styles.countryIso, { color: palette.muted }]}>
                          Country code: {selectedCountry.isoCode}
                        </Text>
                      </View>
                    </View>

                    <View style={[styles.timePanel, { backgroundColor: dark ? "#263B63" : "#ECFDF5" }]}>
                      <View style={[styles.timeIcon, { backgroundColor: palette.surface }]}>
                        <Clock size={20} color="#059669" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.timeLabel, { color: "#34D399" }]}>LOCAL TIME</Text>
                        <Text style={[styles.timeValue, { color: palette.text }]}>{localTime || "--:--:--"}</Text>
                        <Text style={[styles.timeZone, { color: palette.muted }]}>
                          {selectedCountry.timezones?.[0]?.zoneName || "Timezone not available"}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={[styles.countryDetailsCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                    <Text style={[styles.worldSectionTitle, { color: palette.text }]}>Country information</Text>
                    <View style={styles.detailRow}>
                      <View style={[styles.detailIcon, { backgroundColor: dark ? "#263B63" : "#ECFDF5" }]}>
                        <MapPin size={18} color="#059669" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.detailLabel, { color: palette.muted }]}>Phone code</Text>
                        <Text style={[styles.detailValue, { color: palette.text }]}>
                          {selectedCountry.phonecode ? `+${selectedCountry.phonecode}` : "Not available"}
                        </Text>
                      </View>
                    </View>
                    <View style={[styles.detailDivider, { backgroundColor: palette.border }]} />
                    <View style={styles.detailRow}>
                      <View style={[styles.detailIcon, { backgroundColor: dark ? "#263B63" : "#ECFDF5" }]}>
                        <Languages size={18} color="#059669" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.detailLabel, { color: palette.muted }]}>Currency</Text>
                        <Text style={[styles.detailValue, { color: palette.text }]}>
                          {selectedCountry.currency || "Not available"}
                        </Text>
                      </View>
                    </View>
                    <View style={[styles.detailDivider, { backgroundColor: palette.border }]} />
                    <View style={styles.detailRow}>
                      <View style={[styles.detailIcon, { backgroundColor: dark ? "#263B63" : "#ECFDF5" }]}>
                        <Globe size={18} color="#059669" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.detailLabel, { color: palette.muted }]}>Latitude / Longitude</Text>
                        <Text style={[styles.detailValue, { color: palette.text }]}>
                          {selectedCountry.latitude || "—"} / {selectedCountry.longitude || "—"}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={[styles.statesCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                    <View style={styles.statesHeader}>
                      <View>
                        <Text style={[styles.worldSectionTitle, { color: palette.text }]}>States & regions</Text>
                        <Text style={[styles.statesCount, { color: palette.muted }]}>
                          {countryStates.length} listed for {selectedCountry.name}
                        </Text>
                      </View>
                      <View style={[styles.statesCountBadge, { backgroundColor: dark ? "#263B63" : "#ECFDF5" }]}>
                        <Text style={[styles.statesCountBadgeText, { color: "#34D399" }]}>{countryStates.length}</Text>
                      </View>
                    </View>

                    <View style={[styles.searchInputWrap, { backgroundColor: palette.background, borderColor: palette.border }]}>
                      <Search size={18} color="#94A3B8" />
                      <TextInput
                        style={[styles.countrySearchInput, { color: palette.text }]}
                        placeholder="Search states or regions..."
                        placeholderTextColor="#94A3B8"
                        value={stateSearch}
                        onChangeText={setStateSearch}
                      />
                      {!!stateSearch && (
                        <TouchableOpacity onPress={() => setStateSearch("")}>
                          <X size={18} color="#94A3B8" />
                        </TouchableOpacity>
                      )}
                    </View>

                    {filteredStates.length > 0 ? (
                      <View style={styles.statesList}>
                        {filteredStates.map((state) => (
                          <View key={`${state.isoCode}-${state.name}`} style={styles.stateItem}>
                            <View style={styles.stateDot} />
                            <Text style={[styles.stateName, { color: palette.text }]}>{state.name}</Text>
                            <Text style={[styles.stateCode, { color: palette.muted }]}>{state.isoCode}</Text>
                          </View>
                        ))}
                      </View>
                    ) : (
                      <Text style={[styles.emptyText, { color: palette.muted }]}>
                        {countryStates.length === 0
                          ? "No state or region data is available for this country."
                          : "No matching state or region found."}
                      </Text>
                    )}
                  </View>
                </>
              )}
              <View style={{ height: 30 }} />
            </View>
          ) : activeTab === "History" || activeTab === "Favorites" ? (
            <View style={{ paddingTop: 22, paddingBottom: 28 }}>
              <Text style={{ color: palette.text, fontSize: 28, fontWeight: "900", marginBottom: 6 }}>{activeTab}</Text>
              <Text style={{ color: palette.muted, fontSize: 13, marginBottom: 18 }}>{activeTab === "History" ? "Your recent translations are saved on this device." : "Keep useful translations close at hand."}</Text>
              {(activeTab === "History" ? history : favorites).length === 0 ? (
                <View style={[styles.comingSoonCard, { backgroundColor: palette.surface, borderColor: palette.border, marginTop: 15 }]}>
                  {activeTab === "History" ? <Clock size={28} color="#059669" /> : <Star size={28} color="#059669" />}
                  <Text style={[styles.comingSoonTitle, { color: palette.text, marginTop: 12 }]}>Nothing here yet</Text>
                  <Text style={[styles.comingSoonText, { color: palette.muted }]}>{activeTab === "History" ? "Your successful translations will appear here." : "Tap the star on a translation to save it here."}</Text>
                </View>
              ) : (
                (activeTab === "History" ? history : favorites).map((item) => (
                  <TouchableOpacity key={item.id} onPress={() => openRecord(item)} style={{ backgroundColor: palette.surface, borderColor: palette.border, borderWidth: 1, borderRadius: 16, padding: 15, marginBottom: 12 }}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 9 }}>
                      <Text style={{ color: "#059669", fontWeight: "800", fontSize: 11 }}>{item.sourceLanguage} → {item.targetLanguage}</Text>
                      <Text style={{ color: palette.muted, fontSize: 10 }}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                    </View>
                    <Text numberOfLines={2} style={{ color: palette.text, fontSize: 14, fontWeight: "700" }}>{item.inputText}</Text>
                    <Text numberOfLines={3} style={{ color: palette.muted, fontSize: 13, marginTop: 7 }}>{item.translatedText}</Text>
                    <Text style={{ color: "#059669", fontSize: 11, fontWeight: "700", marginTop: 12 }}>Tap to open translation</Text>
                  </TouchableOpacity>
                ))
              )}
              {(activeTab === "History" ? history : favorites).length > 0 && <TouchableOpacity onPress={activeTab === "History" ? clearHistory : clearFavorites} style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 8, padding: 13 }}><Trash2 size={17} color="#DC2626" /><Text style={{ color: "#DC2626", fontWeight: "700" }}>Clear {activeTab.toLowerCase()}</Text></TouchableOpacity>}
            </View>
          ) : activeTab === "Settings" ? (
            <View style={{ paddingTop: 22, paddingBottom: 30 }}>
              <Text style={{ color: palette.text, fontSize: 28, fontWeight: "900", marginBottom: 6 }}>Settings</Text>
              <Text style={{ color: palette.muted, fontSize: 13, marginBottom: 20 }}>Personalize your translation experience.</Text>
              <View style={{ backgroundColor: palette.surface, borderColor: palette.border, borderWidth: 1, borderRadius: 17, padding: 16, marginBottom: 14 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  {dark ? <Moon color="#059669" size={22} /> : <Sun color="#D97706" size={22} />}
                  <View style={{ flex: 1 }}><Text style={{ color: palette.text, fontWeight: "800", fontSize: 14 }}>Dark mode</Text><Text style={{ color: palette.muted, fontSize: 11, marginTop: 3 }}>Switch between light and dark appearance.</Text></View>
                  <Switch value={isDarkMode} onValueChange={setIsDarkMode} trackColor={{ false: "#CBD5E1", true: "#059669" }} thumbColor="#FFFFFF" />
                </View>
              </View>
              <View style={{ backgroundColor: palette.surface, borderColor: palette.border, borderWidth: 1, borderRadius: 17, padding: 16, marginBottom: 14 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}><Volume2 color="#059669" size={21} /><View style={{ flex: 1 }}><Text style={{ color: palette.text, fontWeight: "800", fontSize: 14 }}>Speak translations automatically</Text><Text style={{ color: palette.muted, fontSize: 11, marginTop: 3 }}>Read each translation aloud when it is ready.</Text></View><Switch value={autoSpeak} onValueChange={setAutoSpeak} trackColor={{ false: "#CBD5E1", true: "#059669" }} thumbColor="#FFFFFF" /></View>
                <View style={{ height: 1, backgroundColor: palette.border, marginVertical: 15 }} />
                <Text style={{ color: palette.text, fontWeight: "800", fontSize: 13, marginBottom: 8 }}>Speech speed: {speechRate.toFixed(1)}×</Text>
                <View style={{ flexDirection: "row", gap: 8 }}>{[0.7, 0.9, 1, 1.1].map((rate) => <TouchableOpacity key={rate} onPress={() => setSpeechRate(rate)} style={{ flex: 1, padding: 10, borderRadius: 10, alignItems: "center", backgroundColor: speechRate === rate ? "#059669" : palette.background }}><Text style={{ color: speechRate === rate ? "#FFFFFF" : palette.text, fontWeight: "700", fontSize: 12 }}>{rate}×</Text></TouchableOpacity>)}</View>
              </View>
              <View style={{ backgroundColor: palette.surface, borderColor: palette.border, borderWidth: 1, borderRadius: 17, padding: 16, marginBottom: 14 }}>
                <Text style={{ color: palette.text, fontWeight: "800", fontSize: 14, marginBottom: 13 }}>Storage & privacy</Text>
                <TouchableOpacity onPress={clearHistory} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 10, gap: 10 }}><Clock color="#DC2626" size={18} /><Text style={{ color: palette.text, fontWeight: "600", flex: 1 }}>Clear translation history</Text><ChevronDown color={palette.muted} size={17} /></TouchableOpacity>
                <TouchableOpacity onPress={clearFavorites} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 10, gap: 10 }}><Star color="#D97706" size={18} /><Text style={{ color: palette.text, fontWeight: "600", flex: 1 }}>Clear saved favorites</Text><ChevronDown color={palette.muted} size={17} /></TouchableOpacity>
              </View>
              <View style={{ backgroundColor: palette.surface, borderColor: palette.border, borderWidth: 1, borderRadius: 17, padding: 16 }}><Text style={{ color: palette.text, fontWeight: "800", fontSize: 14 }}>About LingoFlow</Text><Text style={{ color: palette.muted, fontSize: 12, lineHeight: 19, marginTop: 7 }}>Translate text, explore countries, listen to translations and save useful phrases. Translation and speech availability depends on your internet connection, phone services and supported languages.</Text><Text style={{ color: "#059669", fontSize: 11, fontWeight: "800", marginTop: 10 }}>Version 1.0.0</Text></View>
            </View>
          ) : null}
        </ScrollView>

        <Modal visible={languagePicker !== null} animationType="slide" transparent onRequestClose={() => setLanguagePicker(null)}>
          <View style={{ flex: 1, backgroundColor: "rgba(15,23,42,0.45)", justifyContent: "flex-end" }}>
            <View style={{ maxHeight: "82%", backgroundColor: palette.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <Text style={{ color: palette.text, fontSize: 19, fontWeight: "900" }}>Choose {languagePicker === "source" ? "source" : "target"} language</Text>
                <TouchableOpacity onPress={() => setLanguagePicker(null)}><X color={palette.text} size={23} /></TouchableOpacity>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: palette.border, backgroundColor: palette.background, borderRadius: 13, paddingHorizontal: 12, marginBottom: 12 }}>
                <Search color={palette.muted} size={18} /><TextInput value={languageSearch} onChangeText={setLanguageSearch} placeholder="Search 80+ languages..." placeholderTextColor={palette.muted} style={{ flex: 1, padding: 12, color: palette.text }} />
              </View>
              <FlatList data={languages.filter((language) => language.name.toLowerCase().includes(languageSearch.toLowerCase()) || language.code.toLowerCase().includes(languageSearch.toLowerCase()))} keyExtractor={(item) => item.code} keyboardShouldPersistTaps="handled" renderItem={({ item }) => {
                const chosen = (languagePicker === "source" ? sourceLanguage : targetLanguage) === item.name;
                return <TouchableOpacity onPress={() => { if (languagePicker === "source") setSourceLanguage(item.name); else setTargetLanguage(item.name); setLanguagePicker(null); }} style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: palette.border, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}><View><Text style={{ color: palette.text, fontSize: 14, fontWeight: chosen ? "800" : "600" }}>{item.name}</Text><Text style={{ color: palette.muted, fontSize: 10, marginTop: 3 }}>{item.code}</Text></View>{chosen && <Check color="#059669" size={20} />}</TouchableOpacity>;
              }} />
              <Text style={{ color: palette.muted, fontSize: 10, marginTop: 10 }}>Translation and speech support varies by language pair and device.</Text>
            </View>
          </View>
        </Modal>

        {/* BOTTOM NAVIGATION */}
        <View style={[styles.bottomNav, { backgroundColor: palette.surface, borderTopColor: palette.border }]}>
          <TouchableOpacity
            style={styles.navItem}
            onPress={() => setActiveTab("Translate")}
          >
            <Languages
              size={22}
              color={activeTab === "Translate" ? "#059669" : "#94A3B8"}
            />
            <Text
              style={[
                styles.navText,
                { color: activeTab === "Translate" ? "#34D399" : palette.muted },
              ]}
            >
              Translate
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navItem}
            onPress={() => setActiveTab("History")}
          >
            <Clock
              size={22}
              color={activeTab === "History" ? "#059669" : "#94A3B8"}
            />
            <Text
              style={[
                styles.navText,
                { color: activeTab === "History" ? "#34D399" : palette.muted },
              ]}
            >
              History
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navItem}
            onPress={() => setActiveTab("Favorites")}
          >
            <Star
              size={22}
              color={activeTab === "Favorites" ? "#059669" : "#94A3B8"}
            />
            <Text
              style={[
                styles.navText,
                { color: activeTab === "Favorites" ? "#34D399" : palette.muted },
              ]}
            >
              Favorites
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navItem}
            onPress={() => setActiveTab("World")}
          >
            <Globe
              size={22}
              color={activeTab === "World" ? "#059669" : "#94A3B8"}
            />
            <Text
              style={[
                styles.navText,
                { color: activeTab === "World" ? "#34D399" : palette.muted },
              ]}
            >
              World
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navItem}
            onPress={() => setActiveTab("Settings")}
          >
            <Settings
              size={22}
              color={activeTab === "Settings" ? "#059669" : "#94A3B8"}
            />
            <Text
              style={[
                styles.navText,
                { color: activeTab === "Settings" ? "#34D399" : palette.muted },
              ]}
            >
              Settings
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  splashScreen: {
    flex: 1,
    backgroundColor: "#101B4D",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  splashGlowOne: {
    position: "absolute", width: 290, height: 290, borderRadius: 145,
    backgroundColor: "#3730A3", opacity: 0.48, top: "17%", left: -105,
  },
  splashGlowTwo: {
    position: "absolute", width: 260, height: 260, borderRadius: 130,
    backgroundColor: "#1D4ED8", opacity: 0.42, bottom: "13%", right: -95,
  },
  splashLogoWrap: {
    width: 170, height: 170, borderRadius: 85, alignItems: "center",
    justifyContent: "center", backgroundColor: "rgba(99,102,241,0.22)",
    borderWidth: 1, borderColor: "rgba(196,181,253,0.45)",
  },
  splashOrbit: { width: 132, height: 132, borderRadius: 66, alignItems: "center",
    justifyContent: "center", backgroundColor: "#4F46E5", borderWidth: 2,
    borderColor: "#93C5FD",
  },
  splashBubbleOne: { position: "absolute", top: 3, right: -9, width: 43, height: 39,
    borderRadius: 15, alignItems: "center", justifyContent: "center",
    backgroundColor: "#7C3AED", borderWidth: 2, borderColor: "#C4B5FD",
  },
  splashBubbleTwo: { position: "absolute", bottom: 4, left: -10, width: 37, height: 34,
    borderRadius: 13, alignItems: "center", justifyContent: "center",
    backgroundColor: "#2563EB", borderWidth: 2, borderColor: "#93C5FD",
  },
  splashTitle: { color: "#FFFFFF", fontSize: 34, fontWeight: "900", marginTop: 28, letterSpacing: 0.3 },
  splashSubtitle: { color: "#C7D2FE", fontSize: 13, marginTop: 8, letterSpacing: 1.2 },
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

container: {
  flex: 1,
  paddingHorizontal: 20,
  paddingTop: 25,
},

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 15,
    paddingBottom: 25,
  },

  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  headerLogo: {
    width: 48,
    height: 48,
    borderRadius: 12,
  },

  logoText: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
  },

  logoSubText: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 2,
    color: "#059669",
  },

  settingsButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  welcome: {
    marginBottom: 25,
  },

  welcomeTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 13,
  },

  welcomeTagText: {
    color: "#059669",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },

  heading: {
    fontSize: 35,
    fontWeight: "900",
    color: "#0F172A",
    lineHeight: 42,
  },

  headingGreen: {
    color: "#059669",
  },

  description: {
    color: "#64748B",
    fontSize: 13,
    marginTop: 9,
  },

  languageCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  languageRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  languageButton: {
    flex: 1,
  },

  languageLabel: {
    fontSize: 10,
    color: "#94A3B8",
    fontWeight: "800",
    marginBottom: 8,
  },

  languageNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  languageName: {
    fontSize: 15,
    color: "#0F172A",
    fontWeight: "700",
  },

  swapButton: {
    width: 42,
    height: 42,
    backgroundColor: "#059669",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 10,
  },

  inputCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 17,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 15,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  cardTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#334155",
  },

  textInput: {
    minHeight: 105,
    fontSize: 15,
    color: "#0F172A",
    marginTop: 15,
    padding: 0,
    lineHeight: 23,
  },

  inputFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  characterCount: {
    color: "#94A3B8",
    fontSize: 11,
  },

  micButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#ECFDF5",
    justifyContent: "center",
    alignItems: "center",
  },

  translateButton: {
    height: 55,
    backgroundColor: "#059669",
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginBottom: 20,
  },

  translateButtonText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  resultCard: {
    backgroundColor: "#ECFDF5",
    borderRadius: 18,
    padding: 17,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },

  resultLabel: {
    color: "#059669",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },

  resultLanguage: {
    color: "#064E3B",
    fontSize: 16,
    fontWeight: "800",
    marginTop: 5,
  },

  resultActions: {
    flexDirection: "row",
    gap: 8,
  },

  actionButton: {
    width: 36,
    height: 36,
    backgroundColor: "#FFFFFF",
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
  },

  resultText: {
    color: "#0F172A",
    fontSize: 15,
    lineHeight: 24,
    marginTop: 20,
    minHeight: 45,
  },

  resultBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#D1FAE5",
    marginTop: 15,
    paddingTop: 12,
  },

  resultStatus: {
    color: "#059669",
    fontSize: 11,
    fontWeight: "600",
  },

  favoriteButton: {
    padding: 5,
  },

  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 17,
    marginTop: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  infoIcon: {
    width: 42,
    height: 42,
    backgroundColor: "#ECFDF5",
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  infoTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
  },

  infoDescription: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 4,
    lineHeight: 17,
  },

  bottomNav: {
    height: 70,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    marginHorizontal: -20,
  },

  navItem: {
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    flex: 1,
  },

  navText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#94A3B8",
  },

  activeNavText: {
    color: "#059669",
  },

  worldScreen: {
    paddingBottom: 10,
  },
  worldHeading: {
    marginTop: 12,
    marginBottom: 22,
  },
  worldTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 12,
  },
  worldTagText: {
    color: "#059669",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  worldTitle: {
    fontSize: 31,
    fontWeight: "900",
    color: "#0F172A",
  },
  worldDescription: {
    color: "#64748B",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },
  worldSearchCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 15,
    zIndex: 2,
  },
  worldSectionTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 12,
  },
  searchInputWrap: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
    borderRadius: 13,
    paddingHorizontal: 13,
  },
  countrySearchInput: {
    flex: 1,
    minHeight: 46,
    color: "#0F172A",
    fontSize: 13,
    paddingVertical: 8,
  },
  countryResults: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },
  countryResultItem: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  countryFlag: {
    fontSize: 22,
  },
  countryResultName: {
    flex: 1,
    color: "#334155",
    fontSize: 13,
    fontWeight: "600",
  },
  countryCode: {
    color: "#94A3B8",
    fontSize: 10,
    fontWeight: "700",
  },
  countryHeroCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 19,
    padding: 17,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 15,
  },
  countryHeroTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },
  countryFlagBox: {
    width: 62,
    height: 62,
    borderRadius: 17,
    backgroundColor: "#ECFDF5",
    justifyContent: "center",
    alignItems: "center",
  },
  largeFlag: {
    fontSize: 37,
  },
  countryEyebrow: {
    color: "#059669",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: 5,
  },
  selectedCountryName: {
    color: "#0F172A",
    fontSize: 19,
    fontWeight: "900",
  },
  countryIso: {
    color: "#94A3B8",
    fontSize: 11,
    marginTop: 4,
  },
  timePanel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#ECFDF5",
    borderRadius: 15,
    padding: 14,
    marginTop: 18,
  },
  timeIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  timeLabel: {
    color: "#059669",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },
  timeValue: {
    color: "#064E3B",
    fontSize: 24,
    fontWeight: "900",
    marginTop: 2,
    fontVariant: ["tabular-nums"],
  },
  timeZone: {
    color: "#64748B",
    fontSize: 10,
    marginTop: 2,
  },
  countryDetailsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 8,
  },
  detailIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#ECFDF5",
    justifyContent: "center",
    alignItems: "center",
  },
  detailLabel: {
    color: "#94A3B8",
    fontSize: 10,
    fontWeight: "600",
  },
  detailValue: {
    color: "#0F172A",
    fontSize: 13,
    fontWeight: "800",
    marginTop: 3,
  },
  detailDivider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 5,
  },
  statesCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  statesHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  statesCount: {
    color: "#94A3B8",
    fontSize: 10,
    marginTop: -6,
  },
  statesCountBadge: {
    minWidth: 32,
    height: 32,
    paddingHorizontal: 8,
    borderRadius: 11,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
  },
  statesCountBadgeText: {
    color: "#059669",
    fontSize: 12,
    fontWeight: "900",
  },
  statesList: {
    marginTop: 10,
  },
  stateItem: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    gap: 10,
  },
  stateDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#10B981",
  },
  stateName: {
    flex: 1,
    color: "#334155",
    fontSize: 12,
    fontWeight: "600",
  },
  stateCode: {
    color: "#94A3B8",
    fontSize: 10,
  },
  emptyText: {
    color: "#94A3B8",
    fontSize: 12,
    paddingVertical: 14,
    textAlign: "center",
  },
  comingSoonCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 25,
    marginTop: 55,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  comingSoonIcon: {
    width: 54,
    height: 54,
    borderRadius: 17,
    backgroundColor: "#ECFDF5",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 13,
  },
  comingSoonTitle: {
    color: "#0F172A",
    fontSize: 18,
    fontWeight: "900",
  },
  translationError: {
    color: "#DC2626",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 10,
  },
  comingSoonText: {
    color: "#64748B",
    fontSize: 12,
    textAlign: "center",
    marginTop:7,
    lineHeight: 18,
  },
});