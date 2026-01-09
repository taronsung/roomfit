'use client';

import { useEditorStore, getSelectedFurniture, getSelectedRoom } from '@/stores/editor-store';
import { getFurnitureById } from '@/data/furniture-catalog';
import { cn } from '@/lib/utils';
import { 
  X, 
  Move, 
  RotateCcw, 
  Maximize, 
  Lock, 
  Unlock, 
  Trash2, 
  Copy,
  ChevronUp,
  ChevronDown
} from 'lucide-react';

function NumberInput({ 
  label, 
  value, 
  onChange, 
  min, 
  max, 
  step = 0.1,
  unit = 'm'
}: { 
  label: string; 
  value: number; 
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-gray-500 w-4">{label}</span>
      <div className="flex-1 relative">
        <input
          type="number"
          value={value.toFixed(2)}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          min={min}
          max={max}
          step={step}
          className="w-full px-2 py-1 pr-6 text-xs border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400">{unit}</span>
      </div>
    </div>
  );
}

function FurnitureProperties() {
  const { 
    selection, 
    scene, 
    moveFurniture, 
    rotateFurniture, 
    updateFurniture,
    removeFurniture,
    duplicateFurniture 
  } = useEditorStore();
  
  const selectedItems = getSelectedFurniture();
  
  if (selectedItems.length === 0) return null;
  if (selectedItems.length > 1) {
    return (
      <div className="p-4">
        <p className="text-sm text-gray-500">{selectedItems.length}개 항목 선택됨</p>
      </div>
    );
  }

  const item = selectedItems[0];
  const catalogItem = getFurnitureById(item.catalogId);

  const handlePositionChange = (axis: 'x' | 'y' | 'z', value: number) => {
    const newPosition = { ...item.transform.position };
    newPosition[axis] = value;
    moveFurniture(item.id, newPosition);
  };

  const handleRotationChange = (value: number) => {
    const radians = (value * Math.PI) / 180;
    rotateFurniture(item.id, { ...item.transform.rotation, y: radians });
  };

  const rotationDegrees = (item.transform.rotation.y * 180) / Math.PI;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-medium text-gray-900">{catalogItem?.nameKo || item.name}</h3>
          <p className="text-xs text-gray-500">{catalogItem?.name || ''}</p>
        </div>
        <button
          onClick={() => updateFurniture(item.id, { locked: !item.locked })}
          className={cn(
            'p-1.5 rounded-lg transition-colors',
            item.locked ? 'bg-amber-100 text-amber-600' : 'hover:bg-gray-100 text-gray-500'
          )}
          title={item.locked ? 'Unlock' : 'Lock'}
        >
          {item.locked ? <Lock size={14} /> : <Unlock size={14} />}
        </button>
      </div>

      {catalogItem && (
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-xs text-gray-500 mb-1">크기</p>
          <p className="text-sm text-gray-700">
            {Math.round(catalogItem.dimensions.width * 100)}cm × 
            {Math.round(catalogItem.dimensions.depth * 100)}cm × 
            {Math.round(catalogItem.dimensions.height * 100)}cm
          </p>
        </div>
      )}

      <div>
        <div className="flex items-center gap-2 mb-2">
          <Move size={14} className="text-gray-500" />
          <span className="text-xs font-medium text-gray-700">위치</span>
        </div>
        <div className="space-y-2">
          <NumberInput 
            label="X" 
            value={item.transform.position.x} 
            onChange={(v) => handlePositionChange('x', v)} 
          />
          <NumberInput 
            label="Y" 
            value={item.transform.position.y} 
            onChange={(v) => handlePositionChange('y', v)} 
          />
          <NumberInput 
            label="Z" 
            value={item.transform.position.z} 
            onChange={(v) => handlePositionChange('z', v)} 
          />
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-2">
          <RotateCcw size={14} className="text-gray-500" />
          <span className="text-xs font-medium text-gray-700">회전</span>
        </div>
        <NumberInput 
          label="Y" 
          value={rotationDegrees} 
          onChange={handleRotationChange}
          min={0}
          max={360}
          step={15}
          unit="°"
        />
      </div>

      <div className="flex gap-2 pt-2 border-t border-gray-100">
        <button
          onClick={() => duplicateFurniture(item.id)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Copy size={14} />
          복제
        </button>
        <button
          onClick={() => removeFurniture(item.id)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <Trash2 size={14} />
          삭제
        </button>
      </div>
    </div>
  );
}

function RoomProperties() {
  const { updateRoom, updateRoomCeilingHeight, removeRoom } = useEditorStore();
  const room = getSelectedRoom();

  if (!room) return null;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-sm font-medium text-gray-900">{room.name}</h3>
        <p className="text-xs text-gray-500 capitalize">{room.type.replace('_', ' ')}</p>
      </div>

      <div className="bg-gray-50 rounded-lg p-3">
        <p className="text-xs text-gray-500 mb-1">층고 (Ceiling Height)</p>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={room.ceilingHeight.toFixed(2)}
            onChange={(e) => updateRoomCeilingHeight(room.id, parseFloat(e.target.value) || 2.4)}
            step={0.1}
            min={2.0}
            max={5.0}
            className="flex-1 px-2 py-1.5 text-sm border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <span className="text-sm text-gray-500">m</span>
        </div>
      </div>

      <button
        onClick={() => removeRoom(room.id)}
        className="flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-red-200"
      >
        <Trash2 size={14} />
        방 삭제
      </button>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-4">
      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
        <Move size={20} className="text-gray-400" />
      </div>
      <p className="text-sm text-gray-500">항목을 선택하여</p>
      <p className="text-sm text-gray-500">속성을 편집하세요</p>
    </div>
  );
}

export function PropertiesPanel() {
  const { selection } = useEditorStore();

  return (
    <div className="h-full overflow-y-auto p-4">
      {selection.type === 'none' && <EmptyState />}
      {selection.type === 'furniture' && <FurnitureProperties />}
      {selection.type === 'room' && <RoomProperties />}
    </div>
  );
}
