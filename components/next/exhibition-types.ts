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
  sideout: "#e5e5e8",
  draftlens: "#e7e8f0",
  architecture: "#e5ebef",
  proof: "#171719",
  writing: "#e8e8eb",
  contact: "#f87558",
};
