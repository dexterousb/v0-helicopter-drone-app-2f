import { MissionProvider } from "@/lib/mission-context";
import { CopilotApp } from "@/components/copilot-app";

export default function Home() {
  return (
    <MissionProvider>
      <CopilotApp />
    </MissionProvider>
  );
}
