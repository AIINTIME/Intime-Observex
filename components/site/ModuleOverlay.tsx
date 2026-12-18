import { Camera, Cpu, BrainCircuit, ScanEye } from "lucide-react";

/**
 * Decorative backdrop for a module screen, drawn like the on-screen display of a video analytics tool: viewfinder
 * corner brackets, a "live camera" tag, and a few large line icons (AI chip, camera, neural net, scanning eye) that
 * float in the gaps around the video and text. Cyan on the light page, low contrast.
 * Purely visual (aria-hidden); the icons only move while their screen is showing. See globals.css (.mod-vf*).
 */
export function ModuleOverlay({ index }: { index: number }) {
  return (
    <div className="mod-vf" aria-hidden="true">
      <span className="mod-vf-corner mod-vf-tl" />
      <span className="mod-vf-corner mod-vf-tr" />
      <span className="mod-vf-corner mod-vf-bl" />
      <span className="mod-vf-corner mod-vf-br" />

      <span className="mod-vf-tag mod-vf-tag-l">
        <i className="mod-vf-rec" />
        Live · CAM {String(index).padStart(2, "0")}
      </span>
      <span className="mod-vf-tag mod-vf-tag-r">AI detection + human review</span>

      <span className="mod-vf-icon mod-vf-icon-a">
        <Cpu strokeWidth={1.2} />
      </span>
      <span className="mod-vf-icon mod-vf-icon-b">
        <Camera strokeWidth={1.2} />
      </span>
      <span className="mod-vf-icon mod-vf-icon-c">
        <BrainCircuit strokeWidth={1.2} />
      </span>
      <span className="mod-vf-icon mod-vf-icon-d">
        <ScanEye strokeWidth={1.2} />
      </span>
    </div>
  );
}
