import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { loadFont } from "@remotion/google-fonts/Inter";
import timelineData from "./timeline.json";
import { CinematicThreeStage } from "./scenes/ThreeScenes";

const { fontFamily } = loadFont();

export const ZeraOSWhiteCinema: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const currentTime = frame / fps;
  const isFinale = currentTime >= timelineData.logoRevealStart;

  const activeSegment =
    timelineData.segments.find((s) => currentTime >= s.start && currentTime <= s.end) ||
    timelineData.segments.reduce((prev, curr) =>
      Math.abs(curr.start - currentTime) < Math.abs(prev.start - currentTime) ? curr : prev
    );

  const segDuration = Math.max(0.2, activeSegment.end - activeSegment.start);
  const segProgress = Math.min(1, Math.max(0, (currentTime - activeSegment.start) / segDuration));

  const labelOpacity = interpolate(segProgress, [0, 0.12, 0.88, 1], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const labelTranslateY = interpolate(segProgress, [0, 0.15], [16, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const finaleFrame = Math.max(0, frame - Math.floor(timelineData.logoRevealStart * fps));
  const logoSpring = spring({ frame: finaleFrame, fps, config: { damping: 18, stiffness: 90, mass: 0.9 } });

  return (
    <AbsoluteFill style={{ backgroundColor: "#FFFFFF", fontFamily }}>
      <Audio src={staticFile("narration.wav")} volume={1} />
      {!isFinale ? (
        <>
          <ThreeCanvas width={width} height={height} shadows camera={{ position: [0, 1.5, 6.5], fov: 42 }}>
            <CinematicThreeStage
              kind={activeSegment.kind}
              progress={segProgress}
              sceneIndex={activeSegment.index}
              cameraPreset={activeSegment.cameraPreset}
            />
          </ThreeCanvas>
          <Img
            src={staticFile("logo.png")}
            style={{ position: "absolute", top: 44, right: 54, width: 72, height: 72, objectFit: "contain", opacity: 0.92 }}
          />
          <div style={{ position: "absolute", left: 72, bottom: 72, opacity: labelOpacity, transform: `translateY(${labelTranslateY}px)`, maxWidth: 960 }}>
            <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: "#155EEF", marginBottom: 8 }}>
              {activeSegment.label}
            </div>
            <div style={{ fontSize: 28, fontWeight: 500, lineHeight: 1.35, color: "#0F172A" }}>
              {activeSegment.text}
            </div>
          </div>
        </>
      ) : (
        <AbsoluteFill style={{ backgroundColor: "#FFFFFF", justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
          <Img
            src={staticFile("logo.png")}
            style={{ width: 240, height: 240, objectFit: "contain", transform: `scale(${0.86 + logoSpring * 0.14})`, opacity: logoSpring }}
          />
          <div style={{ marginTop: 28, fontSize: 44, fontWeight: 700, letterSpacing: "-0.02em", color: "#0F172A", opacity: logoSpring }}>
            ZeraOS
          </div>
          <div style={{ marginTop: 10, fontSize: 18, fontWeight: 500, letterSpacing: "0.08em", textTransform: "uppercase", color: "#00A88F", opacity: logoSpring }}>
            Neuro-Symbolic Autonomous AI Operating System
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
