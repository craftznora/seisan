import * as React from "react"
import {
  Pressable,
  Text,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native"

type Props = Omit<PressableProps, "style"> & {
  label: string
  variant?: "default" | "secondary" | "outline" | "destructive"
  style?: StyleProp<ViewStyle>
}

export function UIButton({ label, variant = "default", style, ...props }: Props) {
  const variantStyle = styles[variant]
  const variantTextStyle = textStyles[variant]

  return (
    <Pressable style={({ pressed }) => [styles.base, variantStyle, pressed && styles.pressed, style]} {...props}>
      <Text style={[textStyles.base, variantTextStyle]}>{label}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  default: {
    backgroundColor: "#3b82f6",
    borderColor: "#3b82f6",
  },
  secondary: {
    backgroundColor: "#454545",
    borderColor: "#454545",
  },
  outline: {
    backgroundColor: "transparent",
    borderColor: "#696969",
  },
  destructive: {
    backgroundColor: "#dc2626",
    borderColor: "#dc2626",
  },
  pressed: {
    opacity: 0.8,
  },
})

const textStyles = StyleSheet.create({
  base: {
    fontWeight: "600",
    fontSize: 14,
  },
  default: {
    color: "#ffffff",
  },
  secondary: {
    color: "#f1f5f9",
  },
  outline: {
    color: "#f1f5f9",
  },
  destructive: {
    color: "#ffffff",
  },
})
