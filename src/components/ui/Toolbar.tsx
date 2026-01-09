'use client';

import { useEditorStore } from '@/stores/editor-store';
import { EditorTool, EditorMode } from '@/types';
import { cn } from '@/lib/utils';
import {
  MousePointer2,
  Move,
  RotateCcw,
  Grid3X3,
  Eye,
  EyeOff,
  Undo2,
  Redo2,
  Download,
  Trash2,
  Copy,
  Ruler,
  Camera,
  Box,
  Layers
} from 'lucide-react';

interface ToolButtonProps {
  tool: EditorTool;
  icon: React.ReactNode;
  label: string;
  shortcut?: string;
}

function ToolButton({ tool, icon, label, shortcut }: ToolButtonProps) {
  const { tool: currentTool, setTool } = useEditorStore();
  const isActive = currentTool === tool;

  return (
    <button
      onClick={() => setTool(tool)}
      className={cn(
        'flex items-center justify-center w-10 h-10 rounded-lg transition-all',
        'hover:bg-gray-100 active:scale-95',
        isActive && 'bg-blue-100 text-blue-600 hover:bg-blue-100'
      )}
      title={`${label}${shortcut ? ` (${shortcut})` : ''}`}
    >
      {icon}
    </button>
  );
}

export function Toolbar() {
  const {
    mode,
    setMode,
    showGrid,
    setShowGrid,
    showMeasurements,
    setShowMeasurements,
    selection,
    removeFurniture,
    duplicateFurniture,
    undo,
    redo,
  } = useEditorStore();

  const handleDelete = () => {
    if (selection.type === 'furniture') {
      selection.ids.forEach(id => removeFurniture(id));
    }
  };

  const handleDuplicate = () => {
    if (selection.type === 'furniture' && selection.ids.length === 1) {
      duplicateFurniture(selection.ids[0]);
    }
  };

  return (
    <div className="flex items-center gap-1 p-2 bg-white border-b border-gray-200">
      <div className="flex items-center gap-1 pr-3 border-r border-gray-200">
        <button
          onClick={() => setMode('2d')}
          className={cn(
            'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
            mode === '2d' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'
          )}
        >
          2D
        </button>
        <button
          onClick={() => setMode('3d')}
          className={cn(
            'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
            mode === '3d' ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'
          )}
        >
          3D
        </button>
      </div>

      <div className="flex items-center gap-1 px-3 border-r border-gray-200">
        <ToolButton tool="select" icon={<MousePointer2 size={18} />} label="Select" shortcut="V" />
        <ToolButton tool="move" icon={<Move size={18} />} label="Move" shortcut="G" />
        <ToolButton tool="rotate" icon={<RotateCcw size={18} />} label="Rotate" shortcut="R" />
        <ToolButton tool="measure" icon={<Ruler size={18} />} label="Measure" shortcut="M" />
      </div>

      <div className="flex items-center gap-1 px-3 border-r border-gray-200">
        <button
          onClick={() => setShowGrid(!showGrid)}
          className={cn(
            'flex items-center justify-center w-10 h-10 rounded-lg transition-all',
            'hover:bg-gray-100',
            showGrid && 'bg-gray-100'
          )}
          title="Toggle Grid"
        >
          <Grid3X3 size={18} />
        </button>
        <button
          onClick={() => setShowMeasurements(!showMeasurements)}
          className={cn(
            'flex items-center justify-center w-10 h-10 rounded-lg transition-all',
            'hover:bg-gray-100',
            showMeasurements && 'bg-gray-100'
          )}
          title="Toggle Measurements"
        >
          {showMeasurements ? <Eye size={18} /> : <EyeOff size={18} />}
        </button>
      </div>

      <div className="flex items-center gap-1 px-3 border-r border-gray-200">
        <button
          onClick={undo}
          className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-100 transition-all"
          title="Undo (Ctrl+Z)"
        >
          <Undo2 size={18} />
        </button>
        <button
          onClick={redo}
          className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-100 transition-all"
          title="Redo (Ctrl+Y)"
        >
          <Redo2 size={18} />
        </button>
      </div>

      {selection.type === 'furniture' && selection.ids.length > 0 && (
        <div className="flex items-center gap-1 px-3 border-r border-gray-200">
          <button
            onClick={handleDuplicate}
            className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-100 transition-all"
            title="Duplicate (Ctrl+D)"
          >
            <Copy size={18} />
          </button>
          <button
            onClick={handleDelete}
            className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-red-50 text-red-500 transition-all"
            title="Delete (Delete)"
          >
            <Trash2 size={18} />
          </button>
        </div>
      )}

      <div className="flex-1" />

      <div className="flex items-center gap-2">
        <button
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all"
          title="Export Scene"
        >
          <Download size={16} />
          <span className="text-sm font-medium">Export</span>
        </button>
      </div>
    </div>
  );
}
