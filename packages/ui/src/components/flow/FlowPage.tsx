import { useCallback, useEffect, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { FlowData } from '../../types';
import { GitBranch } from 'lucide-react';

// Color map for node types
const typeColors: Record<string, string> = {
  user: '#22c55e',
  channel: '#3b82f6',
  gateway: '#ef4444',
  agent: '#a855f7',
  skill: '#f97316',
};

function convertToReactFlow(data: FlowData): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = data.nodes.map(n => ({
    id: n.id,
    position: { x: n.x, y: n.y },
    data: {
      label: n.label,
      ...n.meta,
    },
    style: {
      background: '#1a1d27',
      border: `2px solid ${typeColors[n.type] || '#2d3348'}`,
      borderRadius: '12px',
      padding: '12px 16px',
      color: '#e2e8f0',
      fontSize: '13px',
      fontWeight: 600,
      boxShadow: `0 4px 12px ${typeColors[n.type] || '#000'}20`,
    },
    type: 'default',
  }));

  const edges: Edge[] = data.edges.map((e, i) => ({
    id: `edge-${i}`,
    source: e.from,
    target: e.to,
    label: e.label,
    animated: true,
    style: { stroke: '#3b82f6', strokeWidth: 1.5 },
    labelStyle: { fill: '#94a3b8', fontSize: 10, fontWeight: 500 },
    labelBgStyle: { fill: '#0f1117', fillOpacity: 0.8 },
  }));

  return { nodes, edges };
}

export default function FlowPage() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [loading, setLoading] = useState(true);

  const loadFlow = useCallback(async () => {
    try {
      const res = await fetch('/api/flow');
      const data: FlowData = await res.json();
      const { nodes: rfNodes, edges: rfEdges } = convertToReactFlow(data);
      setNodes(rfNodes);
      setEdges(rfEdges);
    } catch (err) {
      console.error('Failed to load flow:', err);
    } finally {
      setLoading(false);
    }
  }, [setNodes, setEdges]);

  useEffect(() => {
    loadFlow();
    const interval = setInterval(loadFlow, 30000);
    return () => clearInterval(interval);
  }, [loadFlow]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-[var(--claw-text-dim)]">
        <GitBranch className="animate-pulse mr-2" size={24} />
        Loading flow...
      </div>
    );
  }

  return (
    <div className="h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
        proOptions={{ hideAttribution: true }}
        style={{ background: '#0f1117' }}
      >
        <Background color="#2d3348" gap={20} size={1} />
        <Controls
          style={{ background: '#1a1d27', border: '1px solid #2d3348', borderRadius: '8px' }}
        />
        <MiniMap
          nodeColor={(n) => typeColors[n.type || 'default'] || '#2d3348'}
          maskColor="rgba(15, 17, 23, 0.7)"
          style={{ background: '#1a1d27', border: '1px solid #2d3348', borderRadius: '8px' }}
        />
      </ReactFlow>
    </div>
  );
}
