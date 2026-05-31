import AsyncStorage from "@react-native-async-storage/async-storage"

const TOKEN_KEY = "seisan_mobile_token"
const API_URL_KEY = "seisan_api_url"

export async function saveToken(token: string) {
  await AsyncStorage.setItem(TOKEN_KEY, token)
}

export async function getToken() {
  return AsyncStorage.getItem(TOKEN_KEY)
}

export async function clearToken() {
  await AsyncStorage.removeItem(TOKEN_KEY)
}

export async function saveApiUrl(url: string) {
  await AsyncStorage.setItem(API_URL_KEY, url)
}

export async function getApiUrl() {
  return AsyncStorage.getItem(API_URL_KEY)
}

export async function clearApiUrl() {
  await AsyncStorage.removeItem(API_URL_KEY)
}
