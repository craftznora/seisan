import * as React from "react"
import { View, Text, StyleSheet, type ViewProps } from "react-native"

export function UICard({ style, ...props }: ViewProps) {
  return <View style={[styles.card, style]} {...props} />
}

export function UICardTitle({ children }: { children: React.ReactNode }) {
  return <Text style={styles.title}>{children}</Text>
}

export function UICardDescription({ children }: { children: React.ReactNode }) {
  return <Text style={styles.description}>{children}</Text>
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#353535",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#454545",
    padding: 14,
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fcfcfc",
  },
  description: {
    fontSize: 13,
    color: "#b5b5b5",
  },
})
