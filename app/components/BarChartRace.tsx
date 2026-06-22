"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";

type DataRow = {
  year: number;
  category: string;
  value: number;
};

type RankedValue = {
  category: string;
  value: number;
};

type Frame = {
  year: number;
  ranked: RankedValue[];
};

const TOP_N = 8;
const WIDTH = 960;
const HEIGHT = 560;

const rawRows: DataRow[] = [
  { year: 2016, category: "Alpha", value: 1800 },
  { year: 2016, category: "Bravo", value: 2500 },
  { year: 2016, category: "Charlie", value: 1400 },
  { year: 2016, category: "Delta", value: 1000 },
  { year: 2016, category: "Echo", value: 2100 },
  { year: 2016, category: "Foxtrot", value: 800 },
  { year: 2016, category: "Golf", value: 1300 },
  { year: 2016, category: "Hotel", value: 1100 },
  { year: 2016, category: "India", value: 1600 },

  { year: 2017, category: "Alpha", value: 2100 },
  { year: 2017, category: "Bravo", value: 2700 },
  { year: 2017, category: "Charlie", value: 1700 },
  { year: 2017, category: "Delta", value: 1200 },
  { year: 2017, category: "Echo", value: 2000 },
  { year: 2017, category: "Foxtrot", value: 1000 },
  { year: 2017, category: "Golf", value: 1500 },
  { year: 2017, category: "Hotel", value: 1300 },
  { year: 2017, category: "India", value: 1400 },

  { year: 2018, category: "Alpha", value: 2400 },
  { year: 2018, category: "Bravo", value: 2200 },
  { year: 2018, category: "Charlie", value: 2000 },
  { year: 2018, category: "Delta", value: 1500 },
  { year: 2018, category: "Echo", value: 1900 },
  { year: 2018, category: "Foxtrot", value: 1300 },
  { year: 2018, category: "Golf", value: 1600 },
  { year: 2018, category: "Hotel", value: 1700 },
  { year: 2018, category: "India", value: 1200 },

  { year: 2019, category: "Alpha", value: 2800 },
  { year: 2019, category: "Bravo", value: 2400 },
  { year: 2019, category: "Charlie", value: 2200 },
  { year: 2019, category: "Delta", value: 1800 },
  { year: 2019, category: "Echo", value: 2100 },
  { year: 2019, category: "Foxtrot", value: 1400 },
  { year: 2019, category: "Golf", value: 1800 },
  { year: 2019, category: "Hotel", value: 1900 },
  { year: 2019, category: "India", value: 1500 },

  { year: 2020, category: "Alpha", value: 3100 },
  { year: 2020, category: "Bravo", value: 2600 },
  { year: 2020, category: "Charlie", value: 2400 },
  { year: 2020, category: "Delta", value: 2000 },
  { year: 2020, category: "Echo", value: 2300 },
  { year: 2020, category: "Foxtrot", value: 1700 },
  { year: 2020, category: "Golf", value: 1900 },
  { year: 2020, category: "Hotel", value: 2100 },
  { year: 2020, category: "India", value: 1600 },

  { year: 2021, category: "Alpha", value: 3300 },
  { year: 2021, category: "Bravo", value: 2900 },
  { year: 2021, category: "Charlie", value: 2700 },
  { year: 2021, category: "Delta", value: 2200 },
  { year: 2021, category: "Echo", value: 2500 },
  { year: 2021, category: "Foxtrot", value: 1800 },
  { year: 2021, category: "Golf", value: 2000 },
  { year: 2021, category: "Hotel", value: 2400 },
  { year: 2021, category: "India", value: 1700 },

  { year: 2022, category: "Alpha", value: 3500 },
  { year: 2022, category: "Bravo", value: 3100 },
  { year: 2022, category: "Charlie", value: 2900 },
  { year: 2022, category: "Delta", value: 2400 },
  { year: 2022, category: "Echo", value: 2600 },
  { year: 2022, category: "Foxtrot", value: 2100 },
  { year: 2022, category: "Golf", value: 2200 },
  { year: 2022, category: "Hotel", value: 2700 },
  { year: 2022, category: "India", value: 2000 },

  { year: 2023, category: "Alpha", value: 3800 },
  { year: 2023, category: "Bravo", value: 3300 },
  { year: 2023, category: "Charlie", value: 3100 },
  { year: 2023, category: "Delta", value: 2700 },
  { year: 2023, category: "Echo", value: 2800 },
  { year: 2023, category: "Foxtrot", value: 2300 },
  { year: 2023, category: "Golf", value: 2400 },
  { year: 2023, category: "Hotel", value: 2900 },
  { year: 2023, category: "India", value: 2200 },
];

const margins = { top: 48, right: 96, bottom: 32, left: 132 };

export default function BarChartRace() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const timerRef = useRef<d3.Timer | null>(null);
  const renderRef = useRef<((frame: Frame) => void) | null>(null);
  const frameIndexRef = useRef(0);
  const isPlayingRef = useRef(true);
  const [isPlaying, setIsPlaying] = useState(true);

  const years = useMemo(
    () => Array.from(new Set(rawRows.map((row) => row.year))).sort((a, b) => a - b),
    []
  );

  const categories = useMemo(
    () => Array.from(new Set(rawRows.map((row) => row.category))),
    []
  );

  const frames: Frame[] = useMemo(() => {
    const result: Frame[] = [];

    years.forEach((year, i) => {
      const currentYearData = new Map<string, number>();
      rawRows.forEach((row) => {
        if (row.year === year) {
          currentYearData.set(row.category, row.value);
        }
      });

      const nextYear = years[i + 1];
      const nextYearData = new Map<string, number>();
      if (nextYear) {
        rawRows.forEach((row) => {
          if (row.year === nextYear) {
            nextYearData.set(row.category, row.value);
          }
        });
      }

      const stepsPerYear = 12; // 12 intermediate frames between years (smooth monthly transition)
      for (let step = 0; step < stepsPerYear; step++) {
        const t = step / stepsPerYear;
        const interpolated = new Map<string, number>();

        // Interpolate values for each category
        const allCategories = new Set([...currentYearData.keys(), ...nextYearData.keys()]);
        allCategories.forEach((cat) => {
          const current = currentYearData.get(cat) ?? 0;
          const next = nextYear ? nextYearData.get(cat) ?? 0 : current;
          const value = current + (next - current) * t;
          interpolated.set(cat, value);
        });

        const ranked = Array.from(interpolated.entries())
          .map(([category, value]) => ({ category, value }))
          .sort((a, b) => b.value - a.value)
          .slice(0, TOP_N);

        result.push({ year: year + t, ranked });
      }
    });

    return result;
  }, [years]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const stopPlayback = useCallback(() => {
    timerRef.current?.stop();
    timerRef.current = null;
  }, []);

  const startPlayback = useCallback(() => {
    if (!renderRef.current || frames.length === 0 || timerRef.current) {
      return;
    }

    setIsPlaying(true);
    isPlayingRef.current = true;

    timerRef.current = d3.interval(() => {
      frameIndexRef.current = (frameIndexRef.current + 1) % frames.length;
      renderRef.current?.(frames[frameIndexRef.current]);
    }, 250);
  }, [frames]);

  const pausePlayback = useCallback(() => {
    stopPlayback();
    setIsPlaying(false);
    isPlayingRef.current = false;
  }, [stopPlayback]);

  const resetPlayback = useCallback(() => {
    stopPlayback();
    frameIndexRef.current = 0;
    setIsPlaying(false);
    isPlayingRef.current = false;
    renderRef.current?.(frames[0]);
  }, [frames, stopPlayback]);

  useEffect(() => {
    if (!svgRef.current || frames.length === 0) {
      return;
    }

    const innerWidth = WIDTH - margins.left - margins.right;
    const innerHeight = HEIGHT - margins.top - margins.bottom;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    svg.attr("viewBox", `0 0 ${WIDTH} ${HEIGHT}`).attr("role", "img");

    const color = d3
      .scaleOrdinal<string>()
      .domain(categories)
      .range(d3.schemeTableau10.concat(d3.schemeSet3 as readonly string[]));

    const x = d3.scaleLinear().range([0, innerWidth]);
    const y = d3.scaleBand<string>().range([0, innerHeight]).padding(0.18);

    const root = svg.append("g").attr("transform", `translate(${margins.left},${margins.top})`);

    const axisGroup = root.append("g").attr("class", "x-axis");
    const barsGroup = root.append("g").attr("class", "bars");

    const yearText = svg
      .append("text")
      .attr("x", WIDTH - 16)
      .attr("y", HEIGHT - 12)
      .attr("text-anchor", "end")
      .attr("font-size", 64)
      .attr("font-weight", 700)
      .attr("fill", "#d9e2ec")
      .attr("font-family", "var(--font-geist-sans)");

    const render = (frame: Frame) => {
      const maxValue = d3.max(frame.ranked, (d) => d.value) ?? 0;

      x.domain([0, maxValue * 1.15]);
      y.domain(frame.ranked.map((d) => d.category));

      const transition = d3.transition().duration(200).ease(d3.easeLinear);

      axisGroup
        .transition(transition)
        .call(d3.axisTop(x).ticks(6).tickSizeOuter(0))
        .call((g) => g.select(".domain").attr("stroke", "#b8c4d2"))
        .call((g) => g.selectAll("line").attr("stroke", "#d7e0ea"))
        .call((g) => g.selectAll("text").attr("fill", "#536271").attr("font-size", 12));

      const row = barsGroup
        .selectAll<SVGGElement, RankedValue>("g.row")
        .data(frame.ranked, (d) => d.category);

      const rowEnter = row
        .enter()
        .append("g")
        .attr("class", "row")
        .attr("transform", (d) => `translate(0,${y(d.category) ?? innerHeight})`);

      rowEnter
        .append("rect")
        .attr("height", y.bandwidth())
        .attr("width", 0)
        .attr("rx", 6)
        .attr("fill", (d) => `${color(d.category)}`);

      rowEnter
        .append("text")
        .attr("class", "label")
        .attr("x", -10)
        .attr("y", y.bandwidth() / 2)
        .attr("dy", "0.35em")
        .attr("text-anchor", "end")
        .attr("fill", "#1f2d3a")
        .attr("font-weight", 600)
        .text((d) => d.category);

      rowEnter
        .append("text")
        .attr("class", "value")
        .attr("x", 8)
        .attr("y", y.bandwidth() / 2)
        .attr("dy", "0.35em")
        .attr("fill", "#33475b")
        .attr("font-variant-numeric", "tabular-nums")
        .attr("data-value", 0)
        .text("0");

      const rowMerge = rowEnter.merge(row);

      rowMerge
        .transition(transition)
        .attr("transform", (d) => `translate(0,${y(d.category) ?? innerHeight})`);

      rowMerge
        .select("rect")
        .transition(transition)
        .attr("height", y.bandwidth())
        .attr("width", (d) => x(d.value));

      rowMerge
        .select<SVGTextElement>("text.label")
        .transition(transition)
        .attr("y", y.bandwidth() / 2);

      rowMerge
        .select<SVGTextElement>("text.value")
        .transition(transition)
        .attr("x", (d) => x(d.value) + 8)
        .attr("y", y.bandwidth() / 2)
        .tween("text", function tweenValue(d) {
          const node = d3.select(this);
          const from = Number(node.attr("data-value")) || 0;
          const interpolator = d3.interpolateNumber(from, d.value);
          return (t: number) => {
            const v = interpolator(t);
            node.attr("data-value", `${v}`).text(d3.format(",.0f")(v));
          };
        });

      row
        .exit()
        .transition(transition)
        .attr("transform", `translate(0,${innerHeight})`)
        .style("opacity", 0)
        .remove();

      yearText.text(`${Math.floor(frame.year)}`);
    };

    renderRef.current = render;
    frameIndexRef.current = 0;
    render(frames[0]);

    if (isPlayingRef.current) {
      startPlayback();
    }

    return () => {
      stopPlayback();
      renderRef.current = null;
    };
  }, [categories, frames, startPlayback, stopPlayback]);

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div
        style={{
          display: "flex",
          gap: 10,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <button
          type="button"
          onClick={startPlayback}
          disabled={isPlaying}
          style={controlButtonStyle}
        >
          スタート
        </button>
        <button
          type="button"
          onClick={pausePlayback}
          disabled={!isPlaying}
          style={controlButtonStyle}
        >
          一時停止
        </button>
        <button type="button" onClick={resetPlayback} style={controlButtonStyle}>
          リセット
        </button>
      </div>
      <svg ref={svgRef} aria-label="Animated bar chart race demo" />
    </div>
  );
}

const controlButtonStyle: React.CSSProperties = {
  appearance: "none",
  border: "1px solid #c7d4e3",
  background: "linear-gradient(180deg, #ffffff 0%, #f3f7fb 100%)",
  color: "#203040",
  borderRadius: 999,
  padding: "10px 16px",
  fontSize: 14,
  fontWeight: 700,
  lineHeight: 1,
  cursor: "pointer",
  boxShadow: "0 6px 18px rgba(18, 49, 81, 0.08)",
};