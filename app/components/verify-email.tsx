type VerifyEmailProps = {
  verificationUrl: string;
};

export default function VerifyEmail({ verificationUrl }: VerifyEmailProps) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Verify your email | Aqua-Convert</title>
        {/* This is email HTML, not a Next.js page. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Lobster:wght@400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#f1f5f9",
          color: "#0f172a",
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        <table
          role="presentation"
          width="100%"
          cellPadding="0"
          cellSpacing="0"
          style={{ width: "100%", backgroundColor: "#f1f5f9" }}
        >
          <tbody>
            <tr>
              <td align="center" style={{ padding: "48px 16px" }}>
                <table
                  role="presentation"
                  width="100%"
                  cellPadding="0"
                  cellSpacing="0"
                  style={{
                    width: "100%",
                    maxWidth: "576px",
                    backgroundColor: "#ffffff",
                    borderRadius: "8px",
                  }}
                >
                  <tbody>
                    <tr>
                      <td style={{ padding: "32px" }}>
                        <p
                          style={{
                            margin: "0 0 24px",
                            color: "#1e293b",
                            fontFamily: "'Lobster', cursive",
                            fontSize: "24px",
                            fontWeight: 400,
                          }}
                        >
                          Aqua
                          <span style={{ color: "#06b6d4" }}>Convert</span>
                        </p>
                        <h1
                          style={{
                            margin: "0 0 16px",
                            color: "#0f172a",
                            fontSize: "24px",
                            lineHeight: 1.3,
                          }}
                        >
                          Verify your email address
                        </h1>
                        <p
                          style={{
                            margin: "0 0 24px",
                            color: "#475569",
                            fontSize: "16px",
                            lineHeight: 1.75,
                          }}
                        >
                          Thanks for signing up. Confirm your email address to
                          get started.
                        </p>
                        <table
                          role="presentation"
                          cellPadding="0"
                          cellSpacing="0"
                        >
                          <tbody>
                            <tr>
                              <td
                                align="center"
                                style={{
                                  borderRadius: "6px",
                                  backgroundColor: "#2563eb",
                                }}
                              >
                                <a
                                  href={verificationUrl}
                                  style={{
                                    display: "inline-block",
                                    padding: "12px 20px",
                                    borderRadius: "6px",
                                    color: "#ffffff",
                                    fontSize: "14px",
                                    fontWeight: 700,
                                    lineHeight: 1.4,
                                    textDecoration: "none",
                                  }}
                                >
                                  Verify email
                                </a>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                        <p
                          style={{
                            margin: "24px 0 0",
                            color: "#475569",
                            fontSize: "14px",
                            lineHeight: 1.5,
                          }}
                        >
                          If the button doesn&apos;t work, copy and paste this
                          link into your browser:
                        </p>
                        <p
                          style={{
                            margin: "8px 0 0",
                            color: "#1d4ed8",
                            fontSize: "14px",
                            lineHeight: 1.5,
                            wordBreak: "break-all",
                          }}
                        >
                          <a
                            href={verificationUrl}
                            style={{ color: "#1d4ed8", wordBreak: "break-all" }}
                          >
                            {verificationUrl}
                          </a>
                        </p>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <p
                  style={{
                    margin: "24px 0 0",
                    color: "#64748b",
                    fontSize: "12px",
                    lineHeight: 1.5,
                    textAlign: "center",
                  }}
                >
                  If you didn&apos;t create an account, you can ignore this
                  email.
                </p>
              </td>
            </tr>
          </tbody>
        </table>
      </body>
    </html>
  );
}
