"use client";

import { Player } from "@remotion/player";
import { GridPixelateWipe } from "@/components/ui/grid-pixelate-wipe";

function ScanGrid() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "linear-gradient(135deg, #000000 0%, #02004A 50%, #000000 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(85,108,255,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(85,108,255,0.10) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          height: "2px",
          background:
            "linear-gradient(90deg, transparent, rgba(85,108,255,0.8), transparent)",
          top: "50%",
          boxShadow: "0 0 20px rgba(85,108,255,0.6)",
        }}
      />
      <span
        style={{
          color: "rgba(85,108,255,0.25)",
          fontSize: 120,
          fontWeight: 800,
          letterSpacing: "-0.06em",
          fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
          userSelect: "none",
        }}
      >
        SCANNING
      </span>
    </div>
  );
}

function FinalScene() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(ellipse at 50% 50%, #02004A 0%, #000000 100%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(85,108,255,0.06) 0%, transparent 65%)",
        }}
      />
    </div>
  );
}

function HeroScene() {
  return (
    <GridPixelateWipe
      cols={18}
      rows={10}
      pattern="wave"
      transitionStart={20}
      transitionDuration={50}
      cellFadeFrames={7}
      from={<ScanGrid />}
      to={<FinalScene />}
    />
  );
}

export default function RemotionHero() {
  return (
    <Player
      component={HeroScene}
      durationInFrames={100}
      fps={30}
      compositionWidth={1920}
      compositionHeight={1080}
      controls={false}
      autoPlay
      loop={false}
      clickToPlay={false}
      style={{ width: "100vw", height: "100vh", display: "block" }}
    />
  );
}
