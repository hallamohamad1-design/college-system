import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface TopologyNode {
  name: string;
  description: string;
  icon?: string;
  children?: TopologyNode[];
}

const data: TopologyNode = {
  name: "AASTMT SYSTEM ROOT",
  description: "Core RBAC Engine & DBT Stream",
  children: [
    {
      name: "ADMINISTRATOR",
      description: "Full read/write access to system parameters.",
      children: [
        { name: "Room Inventory", description: "Register and classify campus halls." },
        { name: "Slot Manager", description: "Configure standard vs Ramadan schedules." },
        { name: "Global Audit", description: "Visible trace of all booking operations." },
        { name: "Emergency Admin", description: "Override policies for mission-critical tasks." }
      ]
    },
    {
      name: "BRANCH MANAGER",
      description: "Regional validator for high-impact resources.",
      children: [
        { name: "MP Approval", description: "Validate Multi-Purpose room requests (48h/24h rules)." },
        { name: "Capacity Guard", description: "Monitor regional resource utilization." }
      ]
    },
    {
      name: "STAFF ROLES",
      description: "End-point consumers of the booking engine.",
      children: [
        { name: "Secretary", description: "Multi-Purpose & Exceptional bookings (Mixed Policy)." },
        { name: "Employee", description: "Personal exceptional bookings (Strict Policy)." },
        { name: "Guest", description: "Read-only access to availability stream." }
      ]
    }
  ]
};

export function TopologyDiagram() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 800;
    const height = 500;
    const margin = { top: 40, right: 120, bottom: 40, left: 120 };

    const svg = d3.select(svgRef.current)
      .attr("viewBox", [0, 0, width, height] as any)
      .style("width", "100%")
      .style("height", "auto");

    svg.selectAll("*").remove();

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const tree = d3.tree<TopologyNode>().size([height - margin.top - margin.bottom, width - margin.left - margin.right]);
    const root = d3.hierarchy(data);

    tree(root);

    // Links
    g.selectAll(".link")
      .data(root.links())
      .enter().append("path")
      .attr("class", "link")
      .attr("fill", "none")
      .attr("stroke", "#e2e8f0")
      .attr("stroke-width", 1.5)
      .attr("d", d3.linkHorizontal()
        .x((d: any) => d.y)
        .y((d: any) => d.x) as any
      );

    // Nodes
    const node = g.selectAll(".node")
      .data(root.descendants())
      .enter().append("g")
      .attr("class", (d: any) => "node" + (d.children ? " node--internal" : " node--leaf"))
      .attr("transform", (d: any) => `translate(${d.y},${d.x})`);

    node.append("circle")
      .attr("r", 4)
      .attr("fill", (d: any) => d.depth === 0 ? "#2563eb" : d.depth === 1 ? "#3b82f6" : "#cbd5e1");

    node.append("text")
      .attr("dy", ".35em")
      .attr("x", (d: any) => d.children ? -8 : 8)
      .style("text-anchor", (d: any) => d.children ? "end" : "start")
      .style("font-size", "11px")
      .style("font-weight", (d: any) => d.depth < 2 ? "bold" : "normal")
      .style("fill", (d: any) => d.depth === 0 ? "#1e293b" : "#475569")
      .text((d: any) => d.data.name);

    node.append("text")
      .attr("dy", "1.5em")
      .attr("x", (d: any) => d.children ? -8 : 8)
      .style("text-anchor", (d: any) => d.children ? "end" : "start")
      .style("font-size", "9px")
      .style("fill", "#94a3b8")
      .text((d: any) => d.data.description);

  }, []);

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200 p-8 shadow-sm overflow-x-auto">
      <div className="flex items-center gap-4 mb-8">
        <div className="bg-primary/10 p-2 rounded-lg text-primary">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 10-6-6M2 14l6 6M12 2v20M2 22h20M2 2h20"/></svg>
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">System Topology & RBAC Hierarchy</h2>
          <p className="text-sm text-slate-500">Visual mapping of administrative control layers and operational staff roles.</p>
        </div>
      </div>
      <svg ref={svgRef} className="mx-auto" style={{ maxWidth: "1000px" }}></svg>
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 italic text-[11px] text-slate-500">
          <strong>Efficiency Note:</strong> The Admin node acts as the system oracle, managing global configuration (Slots & Rooms) while the Branch Manager acts as a tactical validator specifically for Multi-Purpose resources.
        </div>
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 italic text-[11px] text-slate-500">
          <strong>Policy Tip:</strong> High-velocity approvals for "Exceptional" bookings are handled automatically by the DBT stream engine if they meet the 24h constraint, reducing manager overhead.
        </div>
      </div>
    </div>
  );
}
