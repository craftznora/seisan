import * as React from "react"
import { TextInput, StyleSheet, type TextInputProps } from "react-native"

export function UIInput(props: TextInputProps) {
  return <TextInput placeholderTextColor="#8d8d8d" style={styles.input} {...props} />
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: "#454545",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#fcfcfc",
    backgroundColor: "#252525",
  },
})
