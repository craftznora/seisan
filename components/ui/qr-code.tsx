"use client"

import { cn } from "@/lib/utils"

type QrCodeProps = {
  value: string
  size?: number
  className?: string
  imageClassName?: string
}

export function QrCode({
  value,
  size = 220,
  className,
  imageClassName,
}: QrCodeProps) {
  return (
    <div
      data-slot="qr-code"
      className={cn(
        "inline-flex items-center justify-center rounded-xl border bg-card p-2 shadow-xs",
        className
      )}
    >
      <img
        src={`https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(value)}`}
        alt="QR code"
        width={size}
        height={size}
        className={cn("rounded-md", imageClassName)}
      />
    </div>
  )
}
