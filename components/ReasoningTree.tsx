import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { AnalysisResult, PathType, ReasoningNode } from '../types';

interface ReasoningTreeProps {
  data: AnalysisResult;
  onNodeClick: (node: ReasoningNode) => void;
}

const ReasoningTree: React.FC<ReasoningTreeProps> = ({ data, onNodeClick }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!data || !svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = 500;
    const margin = { top: 40, right: 90, bottom: 40, left: 90 };

    // Clear previous SVG
    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3.select(svgRef.current)
      .attr("width", width)
      .attr("height", height)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // Convert flat data to hierarchy
    const stratify = d3.stratify<ReasoningNode>()
      .id(d => d.id)
      .parentId(d => d.parentId);

    const root = stratify(data.nodes);

    const treeLayout = d3.tree<ReasoningNode>()
      .size([height - margin.top - margin.bottom, width - margin.left - margin.right]);

    treeLayout(root);

    // Links
    svg.selectAll(".link")
      .data(root.links())
      .enter().append("path")
      .attr("class", "link")
      .attr("d", d3.linkHorizontal()
        .x((d: any) => d.y)
        .y((d: any) => d.x) as any
      )
      .attr("fill", "none")
      .attr("stroke", (d) => {
        // Color based on the target node type
        if (d.target.data.type === PathType.GENIUS) return "#10b981"; // Emerald 500
        if (d.target.data.type === PathType.STUDENT) return "#f43f5e"; // Rose 500
        return "#64748b"; // Slate 500
      })
      .attr("stroke-width", 2)
      .attr("stroke-opacity", 0.6);

    // Nodes
    const nodes = svg.selectAll(".node")
      .data(root.descendants())
      .enter().append("g")
      .attr("class", (d) => "node" + (d.children ? " node--internal" : " node--leaf"))
      .attr("transform", (d) => `translate(${d.y},${d.x})`)
      .style("cursor", "pointer")
      .on("click", (event, d) => onNodeClick(d.data));

    // Circle for Node
    nodes.append("circle")
      .attr("r", 8)
      .attr("fill", (d) => {
        if (d.data.type === PathType.ROOT) return "#f8fafc";
        if (d.data.type === PathType.GENIUS) return "#10b981";
        if (d.data.type === PathType.STUDENT) return "#f43f5e";
        return "#94a3b8";
      })
      .attr("stroke", "#0f172a")
      .attr("stroke-width", 2);

    // Labels
    nodes.append("text")
      .attr("dy", ".35em")
      .attr("x", (d) => d.children ? -12 : 12)
      .style("text-anchor", (d) => d.children ? "end" : "start")
      .text((d) => d.data.label)
      .attr("fill", "#e2e8f0")
      .style("font-size", "12px")
      .style("font-weight", "500")
      .style("text-shadow", "0 1px 2px rgba(0,0,0,0.8)");

  }, [data, onNodeClick]);

  return (
    <div ref={containerRef} className="w-full overflow-x-auto bg-slate-800/50 rounded-lg border border-slate-700/50 p-4">
      <h3 className="text-sm font-semibold text-slate-400 mb-2 uppercase tracking-wider">Reasoning Topology</h3>
      <svg ref={svgRef}></svg>
      <div className="flex gap-4 mt-2 text-xs text-slate-400 justify-center">
        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-rose-500"></div> Student Path</div>
        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-emerald-500"></div> Genius Path</div>
        <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-slate-400"></div> Alternatives</div>
      </div>
    </div>
  );
};

export default ReasoningTree;