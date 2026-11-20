import { ImageResponse } from "next/og";

import { site } from "@/lib/site";

export const alt = `${site.name} — ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const stack = ["React", "Next.js", "Node.js", "Java", "AWS"];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#10253E",
          padding: 72,
          position: "relative",
          fontFamily: "sans-serif",
          backgroundImage:
            "linear-gradient(to right, rgba(245,238,221,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,238,221,0.06) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      >
        {/* coral bar along the bottom edge */}
        <div
          style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 14, background: "#FF6B61", display: "flex" }}
        />

        {/* header row */}
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              border: "1px solid rgba(245,238,221,0.22)",
              background: "#10253E",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 30,
              fontWeight: 700,
              color: "#F5EEDD",
            }}
          >
            NJ
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 999,
                background: "#FF6B61",
                display: "flex",
              }}
            />
            <div
              style={{
                display: "flex",
                fontSize: 22,
                color: "rgba(245,238,221,0.72)",
                letterSpacing: 2,
                textTransform: "uppercase",
              }}
            >
              {`${site.availability} · ${site.location}`}
            </div>
          </div>
        </div>

        {/* headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              fontSize: 82,
              fontWeight: 700,
              color: "#F5EEDD",
              letterSpacing: -3,
              lineHeight: 1.05,
              display: "flex",
            }}
          >
            {site.name}
          </div>
          <div
            style={{
              fontSize: 34,
              color: "rgba(245,238,221,0.72)",
              maxWidth: 900,
              lineHeight: 1.3,
              display: "flex",
            }}
          >
            Software engineer, backend and DevOps. Previously SDE intern at OZi and Bajaj Finserv Health.
          </div>
        </div>

        {/* footer chips */}
        <div style={{ display: "flex", gap: 12 }}>
          {stack.map((tech) => (
            <div
              key={tech}
              style={{
                fontSize: 22,
                color: "rgba(245,238,221,0.72)",
                border: "1px solid rgba(245,238,221,0.22)",
                background: "#10253E",
                borderRadius: 10,
                padding: "8px 16px",
                display: "flex",
              }}
            >
              {tech}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
