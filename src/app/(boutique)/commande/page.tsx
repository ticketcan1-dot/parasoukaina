import type { Metadata } from "next";
import { Finaliser } from "./finaliser";

export const metadata: Metadata = { title: "Votre commande", robots: { index: false } };

export default function Page() {
  return (
    <div className="conteneur min-h-[60vh] py-12 lg:py-20">
      <Finaliser />
    </div>
  );
}
