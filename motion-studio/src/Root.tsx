import { Composition } from "remotion";
import { SideoutFilmComposition } from "../../components/motion/SideoutFilmComposition";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SideoutProductFilm"
        component={SideoutFilmComposition}
        durationInFrames={270}
        fps={30}
        width={1600}
        height={1000}
        defaultProps={{
          customer: {
            label: "Customer",
            heading: "Customer experience.",
            image: "studio/sideout-customer.webp",
            detailImage: "studio/sideout-booking-rules.webp",
            detailLabel: "Booking rules",
            detail:
              "Booking rules, member value, and access in one customer surface.",
          },
          wallet: {
            label: "Wallet",
            heading: "Value beyond the booking.",
            image: "studio/sideout-wallet.webp",
            detailImage: "studio/sideout-wallet-value.webp",
            detailLabel: "Wallet value",
            detail:
              "Credits, packs, and memberships belong to the booking model.",
          },
          operator: {
            label: "Operator",
            heading: "The operator side.",
            image: "studio/sideout-operator.webp",
            detailImage: "studio/sideout-approvals.webp",
            detailLabel: "Request approvals",
            detail:
              "The other side of the product: approvals, scheduling, and retention.",
          },
        }}
      />
    </>
  );
};
