import * as React from "react"
import { StatusBar } from "expo-status-bar"
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from "react-native"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import { WebView } from "react-native-webview"

import { getApiUrl, saveApiUrl } from "@/lib/storage"

const FALLBACK_URL =
  (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env
    ?.EXPO_PUBLIC_API_BASE_URL ?? "https://192.168.1.100:3000"

function normalizeBaseUrl(url: string) {
  const trimmed = url.trim()
  if (!trimmed) return FALLBACK_URL

  // Upgrade legacy HTTP mobile URLs to HTTPS for secure camera APIs.
  if (trimmed.startsWith("http://")) {
    return `https://${trimmed.slice("http://".length)}`
  }

  if (!trimmed.startsWith("https://")) {
    return `https://${trimmed}`
  }

  return trimmed
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  )
}

function AppContent() {
  const [booting, setBooting] = React.useState(true)
  const [baseUrl, setBaseUrl] = React.useState(FALLBACK_URL)
  const envBaseUrl = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env
    ?.EXPO_PUBLIC_API_BASE_URL

  React.useEffect(() => {
    void (async () => {
      const storedUrl = await getApiUrl()
      const preferredUrl = envBaseUrl?.trim() ? envBaseUrl : storedUrl ?? FALLBACK_URL
      const nextUrl = normalizeBaseUrl(preferredUrl)
      setBaseUrl(nextUrl)
      await saveApiUrl(nextUrl)
      setBooting(false)
    })()
  }, [envBaseUrl])

  if (booting) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.center}>
          <ActivityIndicator />
          <Text style={styles.info}>Loading Seisan...</Text>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.webContainer}>
        <WebView
          style={styles.webView}
          source={{ uri: `${baseUrl}/login` }}
          userAgent="SeisanMobileApp/1.0"
          startInLoadingState
          renderLoading={() => (
            <View style={styles.center}>
              <ActivityIndicator />
              <Text style={styles.info}>Loading Seisan mobile...</Text>
            </View>
          )}
          sharedCookiesEnabled
          javaScriptEnabled
          domStorageEnabled
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          mediaCapturePermissionGrantType="grantIfSameHostElsePrompt"
          originWhitelist={["*"]}
        />
      </View>
      <StatusBar style="auto" />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#252525",
  },
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 16,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  webContainer: {
    flex: 1,
  },
  webView: {
    flex: 1,
    backgroundColor: "#252525",
  },
  info: {
    color: "#b5b5b5",
    fontSize: 13,
  },
})
