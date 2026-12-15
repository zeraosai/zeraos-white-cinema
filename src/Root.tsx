import React from "react";
import { Composition } from "remotion";
import { ZeraOSWhiteCinema } from "./ZeraOSWhiteCinema";
import timelineData from "./timeline.json";

export const RemotionRoot: React.FC = () => {
  const totalFrames = Math.ceil(timelineData.duration * 60);
  return (
    <Composition
      id="ZeraOSWhiteCinema"
      component={ZeraOSWhiteCinema}
      durationInFrames={totalFrames}
      fps={60}
      width={1920}
      height={1080}
    />
  );
};
