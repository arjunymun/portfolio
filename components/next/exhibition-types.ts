export type ExhibitionKind =
  | "identity"
  | "sideout"
  | "draftlens"
  | "architecture"
  | "proof"
  | "writing"
  | "contact";

export const exhibitionGround: Record<ExhibitionKind, string> = {
  identity: "#0e1115",
  sideout: "#bad5bf",
  draftlens: "#e7e8f0",
  architecture: "#e5ebef",
  proof: "#111a1d",
  writing: "#e6e9e2",
  contact: "#f87558",
};
