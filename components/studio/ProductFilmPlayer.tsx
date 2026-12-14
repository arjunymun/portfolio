"use client";

import { Player, type PlayerRef } from "@remotion/player";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  SideoutFilmComposition,
  type SideoutFilmProps,
} from "../motion/SideoutFilmComposition";

function useCanPlayMotion() {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setEnabled(!media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  return enabled;
}

export default function ProductFilmPlayer({
  film,
}: {
  film: SideoutFilmProps;
}) {
  const player = useRef<PlayerRef>(null);
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(false);
  const cinematic = useCanPlayMotion();

  useEffect(() => {
    const current = player.current;
    if (!current) return;
    let finished = false;
    const updateFrame = ({ detail }: { detail: { frame: number } }) =>
      setFrame(detail.frame);
    const play = () => {
      finished = false;
      setPlaying(true);
    };
    const pause = () => setPlaying(false);
    const ended = () => {
      if (finished) return;
      finished = true;
      current.seekTo(269);
      setFrame(269);
      setPlaying(false);
    };
    const visibility = () => {
      if (document.hidden) current.pause();
    };
    current.addEventListener("frameupdate", updateFrame);
    current.addEventListener("play", play);
    current.addEventListener("pause", pause);
    current.addEventListener("ended", ended);
    document.addEventListener("visibilitychange", visibility);
    if (cinematic && !document.hidden) current.play();
    else current.pause();
    return () => {
      current.removeEventListener("frameupdate", updateFrame);
      current.removeEventListener("play", play);
      current.removeEventListener("pause", pause);
      current.removeEventListener("ended", ended);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [cinematic]);

  return (
    <div
      className="product-film"
      data-testid="product-film"
      data-frame={frame}
      data-playing={playing}
    >
      <Player
        ref={player}
        component={SideoutFilmComposition}
        inputProps={film}
        durationInFrames={270}
        compositionWidth={1600}
        compositionHeight={1000}
        fps={30}
        loop={false}
        moveToBeginningWhenEnded={false}
        clickToPlay={false}
        style={{ width: "100%", aspectRatio: "8 / 5" }}
        errorFallback={() => (
          <p className="film-error" role="alert">
            The motion preview could not load. The project screenshots are still
            available.
          </p>
        )}
      />
      <div className="film-controls">
        <button
          type="button"
          aria-label={playing ? "Pause product film" : "Play product film"}
          title={playing ? "Pause film" : "Play film"}
          disabled={!cinematic}
          onClick={() => {
            const current = player.current;
            if (!current) return;
            if (current.isPlaying()) current.pause();
            else current.play();
          }}
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <button
          type="button"
          aria-label="Restart product film"
          title="Restart film"
          disabled={!cinematic}
          onClick={() => {
            player.current?.seekTo(0);
            player.current?.play();
          }}
        >
          <RotateCcw size={17} />
        </button>
        <input
          aria-label="Film position"
          type="range"
          min={0}
          max={269}
          value={frame}
          aria-valuetext={`${(frame / 30).toFixed(1)} seconds of 9 seconds`}
          onChange={(event) => {
            player.current?.pause();
            player.current?.seekTo(Number(event.target.value));
          }}
        />
        <output>{(frame / 30).toFixed(1)} / 9s</output>
      </div>
    </div>
  );
}
