import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  Download,
  Info,
  Network
} from 'lucide-react';
import { useParsing } from '../context/ParsingContext';

export default function ParseTreeVisualizer({ treeDataOverride = null }) {
  const { parseResult } = useParsing();
  const treeData = treeDataOverride || parseResult?.parse_tree;

  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const zoomBehaviorRef = useRef(null);
  const [selectedNode, setSelectedNode] = useState(null);

  useEffect(() => {
    if (!treeData || !svgRef.current || !containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth || 800;
    const height = 520;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear previous render

    // Root group for zoom and pan
    const g = svg.append('g').attr('class', 'tree-viewport');

    // Setup d3 zoom behavior
    const zoom = d3
      .zoom()
      .scaleExtent([0.2, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    zoomBehaviorRef.current = zoom;
    svg.call(zoom);

    // Create D3 Hierarchy & Tree Layout
    const root = d3.hierarchy(treeData);
    const treeLayout = d3.tree().nodeSize([70, 90]);
    treeLayout(root);

    // Links (branches)
    g.selectAll('.link')
      .data(root.links())
      .enter()
      .append('path')
      .attr('class', 'link')
      .attr('fill', 'none')
      .attr('stroke', '#4B5563')
      .attr('stroke-width', 2)
      .attr(
        'd',
        d3
          .linkVertical()
          .x((d) => d.x)
          .y((d) => d.y)
      );

    // Nodes
    const nodes = g
      .selectAll('.node')
      .data(root.descendants())
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr('transform', (d) => `translate(${d.x},${d.y})`)
      .style('cursor', 'pointer')
      .on('click', (event, d) => {
        setSelectedNode(d.data);
      });

    // Node circles / boxes
    nodes
      .append('circle')
      .attr('r', 20)
      .attr('fill', (d) => (d.data.is_terminal ? '#065F46' : '#1E40AF'))
      .attr('stroke', (d) => (d.data.is_terminal ? '#10B981' : '#3B82F6'))
      .attr('stroke-width', 2)
      .attr('class', 'transition-all hover:scale-110');

    // Node text
    nodes
      .append('text')
      .attr('dy', '0.35em')
      .attr('text-anchor', 'middle')
      .attr('fill', '#FFFFFF')
      .attr('font-size', '12px')
      .attr('font-weight', 'bold')
      .attr('font-family', 'monospace')
      .text((d) => d.data.name);

    // Initial centering of tree
    const initialTransform = d3.zoomIdentity.translate(width / 2, 50).scale(0.85);
    svg.call(zoom.transform, initialTransform);
  }, [treeData]);

  const handleZoomIn = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(250).call(zoomBehaviorRef.current.scaleBy, 1.3);
    }
  };

  const handleZoomOut = () => {
    if (svgRef.current && zoomBehaviorRef.current) {
      d3.select(svgRef.current).transition().duration(250).call(zoomBehaviorRef.current.scaleBy, 0.7);
    }
  };

  const handleReset = () => {
    if (svgRef.current && zoomBehaviorRef.current && containerRef.current) {
      const width = containerRef.current.clientWidth || 800;
      const initialTransform = d3.zoomIdentity.translate(width / 2, 50).scale(0.85);
      d3.select(svgRef.current).transition().duration(300).call(zoomBehaviorRef.current.transform, initialTransform);
    }
  };

  const handleExportSvg = () => {
    if (!svgRef.current) return;
    const svgEl = svgRef.current;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgEl);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const downloadLink = document.createElement('a');
    downloadLink.href = url;
    downloadLink.download = 'ParserViz_Parse_Tree.svg';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
  };

  if (!treeData) {
    return (
      <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-8 text-center text-gray-400">
        <Network className="w-12 h-12 text-gray-600 mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-gray-300">No Parse Tree Generated</h3>
        <p className="text-sm mt-1">Execute parsing on a valid grammar and string to generate an interactive parse tree.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="bg-[#1F2937] border border-gray-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-4">
        {/* Zoom Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleZoomIn}
            title="Zoom In"
            className="p-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            title="Zoom Out"
            className="p-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleReset}
            title="Fit to Screen"
            className="p-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors cursor-pointer"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleReset}
            title="Reset View"
            className="p-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-blue-700 border border-blue-400 inline-block"></span>
            <span className="text-gray-300">Non-Terminal (Parent)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-emerald-700 border border-emerald-400 inline-block"></span>
            <span className="text-gray-300">Terminal (Leaf)</span>
          </div>
        </div>

        {/* Export SVG Button */}
        <button
          onClick={handleExportSvg}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-medium border border-gray-700 transition-colors cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export SVG</span>
        </button>
      </div>

      {/* SVG Canvas Container */}
      <div
        ref={containerRef}
        className="relative bg-gray-950 rounded-xl border border-gray-800 overflow-hidden shadow-inner h-[520px] select-none"
      >
        <svg ref={svgRef} className="w-full h-full cursor-grab active:cursor-grabbing"></svg>

        {/* Node Detail Floating Modal / Overlay */}
        {selectedNode && (
          <div className="absolute bottom-4 left-4 bg-gray-900/95 border border-gray-700 rounded-xl p-4 shadow-xl max-w-sm backdrop-blur-md">
            <div className="flex items-center justify-between gap-3 mb-2">
              <span className="text-xs uppercase font-bold text-gray-400 flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-blue-400" /> Selected Node Details
              </span>
              <button
                onClick={() => setSelectedNode(null)}
                className="text-gray-400 hover:text-white text-xs font-bold px-1"
              >
                ✕
              </button>
            </div>
            <div className="text-xs space-y-1.5">
              <div>
                <span className="text-gray-400">Symbol: </span>
                <span className="font-mono font-bold text-base text-blue-400">{selectedNode.name}</span>
              </div>
              <div>
                <span className="text-gray-400">Type: </span>
                <span className={selectedNode.is_terminal ? 'text-emerald-400 font-semibold' : 'text-blue-300 font-semibold'}>
                  {selectedNode.is_terminal ? 'Terminal (Token)' : 'Non-Terminal Variable'}
                </span>
              </div>
              {selectedNode.rule && (
                <div>
                  <span className="text-gray-400">Expansion Rule: </span>
                  <span className="font-mono text-emerald-400 font-semibold">{selectedNode.rule}</span>
                </div>
              )}
              {selectedNode.step_number > 0 && (
                <div>
                  <span className="text-gray-400">Created At Step: </span>
                  <span className="font-mono text-gray-200">#{selectedNode.step_number}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
