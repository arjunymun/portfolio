import {
  AbsoluteFill,
  CanvasImage,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadSyne } from "@remotion/google-fonts/Syne";
import { loadFont as loadDMSans } from "@remotion/google-fonts/DMSans";

const display = loadSyne("normal", { weights: ["500"], subsets: ["latin"] });
const body = loadDMSans("normal", {
  weights: ["400", "500"],
  subsets: ["latin"],
});
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type FilmView = {
  label: string;
  heading: string;
  image: string;
  detailImage: string;
  detailLabel: string;
  detail: string;
};

export type SideoutFilmProps = {
  customer: FilmView;
  wallet: FilmView;
  operator: FilmView;
};

function ProductShot({
  view,
  index,
  last = false,
}: {
  view: FilmView;
  index: number;
  last?: boolean;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill
      data-film-shot={view.label}
      style={{
        backgroundColor: "#171b1d",
        color: "#f3f5f2",
        fontFamily: body.fontFamily,
        letterSpacing: 0,
        opacity: interpolate(
          frame,
          last ? [0, 0.5 * fps] : [0, 0.5 * fps, 3 * fps, 3.5 * fps],
          last ? [0, 1] : [index === 1 ? 1 : 0, 1, 1, 0],
          clamp,
        ),
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 45,
          fontFamily: display.fontFamily,
          fontSize: 64,
          fontWeight: 500,
        }}
      >
        Sideout<span style={{ color: "#9de3b6" }}>.</span>
      </div>
      <div
        style={{
          position: "absolute",
          left: 610,
          right: 60,
          top: 58,
          fontFamily: display.fontFamily,
          fontSize: 42,
          fontWeight: 500,
          opacity: interpolate(frame, [0, 0.5 * fps], [0.4, 1], {
            ...clamp,
            easing: ease,
          }),
          translate: interpolate(
            frame,
            [0, 0.7 * fps],
            ["24px 0px", "0px 0px"],
            { ...clamp, easing: ease },
          ),
        }}
      >
        {view.heading}
      </div>
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 165,
          color: "#9de3b6",
          fontSize: 22,
        }}
      >
        {view.label}
      </div>
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 220,
          width: 1040,
          height: 690,
          overflow: "hidden",
          backgroundColor: "#f7f7f2",
          borderRadius: 6,
          boxShadow: "0 28px 50px #0005",
          clipPath: `inset(0 0 0 ${interpolate(frame, [0, 0.75 * fps], [5, 0], { ...clamp, easing: ease })}%)`,
          translate: interpolate(
            frame,
            [0, 0.9 * fps],
            ["55px 0px", "0px 0px"],
            { ...clamp, easing: ease },
          ),
        }}
      >
        <CanvasImage
          src={staticFile(view.image)}
          premountFor={fps}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            scale: interpolate(frame, [0, 2.7 * fps], [1.025, 1], {
              ...clamp,
              easing: ease,
              output: "perceptual-scale",
            }),
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 1170,
          top: 425,
          width: 370,
          opacity: interpolate(frame, [0.4 * fps, 1.1 * fps], [0, 1], {
            ...clamp,
            easing: ease,
          }),
          translate: interpolate(
            frame,
            [0.4 * fps, 1.2 * fps],
            ["0px 40px", "0px 0px"],
            { ...clamp, easing: ease },
          ),
        }}
      >
        <div style={{ fontSize: 22, color: "#d2dfd5", marginBottom: 22 }}>
          {view.detailLabel}
        </div>
        <div
          style={{
            overflow: "hidden",
            borderRadius: 4,
            backgroundColor: "#f7f7f2",
            boxShadow: "0 18px 35px #0004",
          }}
        >
          <CanvasImage
            src={staticFile(view.detailImage)}
            premountFor={fps}
            style={{
              display: "block",
              width: 370,
              height: "auto",
              objectFit: "contain",
              scale: interpolate(frame, [0.4 * fps, 1.4 * fps], [1.06, 1], {
                ...clamp,
                easing: ease,
                output: "perceptual-scale",
              }),
            }}
          />
        </div>
        <p
          style={{
            fontSize: 24,
            lineHeight: 1.45,
            color: "#d2dfd5",
            margin: "26px 0 0",
          }}
        >
          {view.detail}
        </p>
      </div>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 950,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 18,
          color: "#bec9c1",
        }}
      >
        <span>Customer experience / Operator system</span>
        <span>{index} / 3</span>
      </div>
    </AbsoluteFill>
  );
}

export function SideoutFilmComposition({
  customer,
  wallet,
  operator,
}: SideoutFilmProps) {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#171b1d" }}>
      <Sequence
        name="Customer experience"
        from={0}
        durationInFrames={3.5 * fps}
        premountFor={fps}
      >
        <ProductShot view={customer} index={1} />
      </Sequence>
      <Sequence
        name="Wallet value"
        from={3 * fps}
        durationInFrames={3.5 * fps}
        premountFor={fps}
      >
        <ProductShot view={wallet} index={2} />
      </Sequence>
      <Sequence
        name="Operator system"
        from={6 * fps}
        durationInFrames={3 * fps}
        premountFor={fps}
      >
        <ProductShot view={operator} index={3} last />
      </Sequence>
    </AbsoluteFill>
  );
}
