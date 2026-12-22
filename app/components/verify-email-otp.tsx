// app/components/verify-email-otp.tsx
import * as React from "react";

interface VerifyEmailOtpProps {
  otp: string;
  expiresInSeconds?: number;
}

export default function VerifyEmailOtp({ otp, expiresInSeconds = 600 }: VerifyEmailOtpProps) {
  const minutes = Math.floor(expiresInSeconds / 60);
  const seconds = expiresInSeconds % 60;
  const expiryDuration = [
    minutes ? `${minutes} minute${minutes === 1 ? "" : "s"}` : null,
    seconds ? `${seconds} second${seconds === 1 ? "" : "s"}` : null,
  ]
    .filter(Boolean)
    .join(" and ");

  return (
    <div
      style={{
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        maxWidth: 480,
        margin: "0 auto",
        padding: 24,
        color: "#111827",
      }}
    >
      <h2 style={{ margin: "0 0 12px" }}>Verify your email address</h2>
      <p style={{ margin: "0 0 20px", lineHeight: 1.5 }}>
        Enter this code on the Aqua-Convert sign-up page to finish creating your account:
      </p>

      <div
        style={{
          fontSize: 32,
          fontWeight: 700,
          letterSpacing: 8,
          textAlign: "center",
          padding: "16px 0",
          background: "#f3f4f6",
          borderRadius: 8,
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        }}
      >
        {otp}
      </div>

      <p style={{ margin: "20px 0 0", fontSize: 14, color: "#6b7280", lineHeight: 1.5 }}>
        This code expires in {expiryDuration}. If you didn&apos;t create an account, you
        can safely ignore this email.
      </p>
    </div>
  );
}