import type { Metadata } from "next";
import { MerchantAssistant } from "./merchant-assistant";

export const metadata: Metadata = { title: "Campaign assistant | Reminiscence Engine" };

export default function AssistantPage() {
  return <MerchantAssistant />;
}
