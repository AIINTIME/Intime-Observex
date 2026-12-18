"use client";

import { BarChart, BoxplotChart, CustomChart, FunnelChart, GaugeChart, HeatmapChart, LineChart, ScatterChart } from "echarts/charts";
import { AriaComponent, GridComponent, LegendComponent, MarkAreaComponent, MarkLineComponent, TooltipComponent, VisualMapComponent } from "echarts/components";
import * as echarts from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { useEffect, useRef } from "react";
import type { ChartPayload } from "@/lib/dashboard/types";
import { buildOption } from "./chartOptions";

echarts.use([BarChart, BoxplotChart, CustomChart, FunnelChart, GaugeChart, HeatmapChart, LineChart, ScatterChart, AriaComponent, GridComponent, LegendComponent, MarkAreaComponent, MarkLineComponent, TooltipComponent, VisualMapComponent, CanvasRenderer]);

/** The only file that talks to ECharts. Loaded on the client only. */
export default function EChart({ chart, height, fontSize, label }: { chart: ChartPayload; height: number; fontSize: number; label: string }) {
  const el = useRef<HTMLDivElement>(null);
  const inst = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!el.current) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const instance = echarts.init(el.current, undefined, { renderer: "canvas" });
    inst.current = instance;
    instance.setOption(buildOption(chart, { fs: fontSize, animate: !reduced }) as echarts.EChartsCoreOption, true);
    const ro = new ResizeObserver(() => instance.resize());
    ro.observe(el.current);
    return () => {
      ro.disconnect();
      instance.dispose();
      inst.current = null;
    };
  }, [chart, fontSize]);

  return <div ref={el} role="img" aria-label={label} style={{ height }} className="w-full" data-testid="echart" />;
}
