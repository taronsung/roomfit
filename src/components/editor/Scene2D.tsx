'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import { useEditorStore } from '@/stores/editor-store';
import { Room, FurnitureItem, Vector2D } from '@/types';
import { getFurnitureById } from '@/data/furniture-catalog';
import { cn } from '@/lib/utils';

const GRID_SIZE = 0.5;
const SCALE = 50;

function worldToScreen(point: Vector2D, offset: Vector2D, scale: number): Vector2D {
  return {
    x: point.x * scale + offset.x,
    y: point.y * scale + offset.y,
  };
}

function screenToWorld(point: Vector2D, offset: Vector2D, scale: number): Vector2D {
  return {
    x: (point.x - offset.x) / scale,
    y: (point.y - offset.y) / scale,
  };
}

export function Scene2D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 400, y: 300 });
  const [scale, setScale] = useState(SCALE);
  const [isPanning, setIsPanning] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
  
  const { scene, selection, setSelection, moveFurniture, clearSelection } = useEditorStore();

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    
    ctx.fillStyle = '#fafafa';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = '#e5e5e5';
    ctx.lineWidth = 1;
    
    const gridSpacing = GRID_SIZE * scale;
    const startX = offset.x % gridSpacing;
    const startY = offset.y % gridSpacing;

    for (let x = startX; x < width; x += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    
    for (let y = startY; y < height; y += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    scene.rooms.forEach((room) => {
      const isSelected = selection.type === 'room' && selection.ids.includes(room.id);
      
      if (room.polygon.length < 3) return;
      
      ctx.beginPath();
      const firstPoint = worldToScreen(
        { x: room.polygon[0].x, y: room.polygon[0].y },
        offset,
        scale
      );
      ctx.moveTo(firstPoint.x, firstPoint.y);
      
      for (let i = 1; i < room.polygon.length; i++) {
        const point = worldToScreen(
          { x: room.polygon[i].x, y: room.polygon[i].y },
          offset,
          scale
        );
        ctx.lineTo(point.x, point.y);
      }
      ctx.closePath();

      ctx.fillStyle = isSelected ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255, 255, 255, 0.8)';
      ctx.fill();
      
      ctx.strokeStyle = isSelected ? '#3b82f6' : '#9ca3af';
      ctx.lineWidth = isSelected ? 3 : 2;
      ctx.stroke();

      const centerX = room.polygon.reduce((sum, p) => sum + p.x, 0) / room.polygon.length;
      const centerY = room.polygon.reduce((sum, p) => sum + p.y, 0) / room.polygon.length;
      const screenCenter = worldToScreen({ x: centerX, y: centerY }, offset, scale);
      
      ctx.fillStyle = '#6b7280';
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(room.name, screenCenter.x, screenCenter.y);
    });

    scene.furniture.forEach((item) => {
      const isSelected = selection.type === 'furniture' && selection.ids.includes(item.id);
      const catalogItem = getFurnitureById(item.catalogId);
      
      if (!catalogItem) return;
      
      const pos = worldToScreen(
        { x: item.transform.position.x, y: item.transform.position.z },
        offset,
        scale
      );
      
      const width = catalogItem.dimensions.width * scale;
      const depth = catalogItem.dimensions.depth * scale;

      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate(item.transform.rotation.y);

      ctx.fillStyle = isSelected ? 'rgba(34, 197, 94, 0.3)' : 'rgba(107, 114, 128, 0.2)';
      ctx.fillRect(-width / 2, -depth / 2, width, depth);
      
      ctx.strokeStyle = isSelected ? '#22c55e' : '#6b7280';
      ctx.lineWidth = isSelected ? 2 : 1;
      ctx.strokeRect(-width / 2, -depth / 2, width, depth);

      ctx.fillStyle = '#374151';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      const label = catalogItem.nameKo.length > 8 
        ? catalogItem.nameKo.slice(0, 8) + '...' 
        : catalogItem.nameKo;
      ctx.fillText(label, 0, 0);

      ctx.restore();
    });

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(offset.x, offset.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }, [scene, selection, offset, scale]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const resizeObserver = new ResizeObserver(() => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      draw();
    });

    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, [draw]);

  useEffect(() => {
    draw();
  }, [draw]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      setIsPanning(true);
      setLastMousePos({ x: e.clientX, y: e.clientY });
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const mousePos = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
    const worldPos = screenToWorld(mousePos, offset, scale);

    let clickedItem: FurnitureItem | null = null;
    for (const item of scene.furniture) {
      const catalogItem = getFurnitureById(item.catalogId);
      if (!catalogItem) continue;
      
      const dx = worldPos.x - item.transform.position.x;
      const dy = worldPos.y - item.transform.position.z;
      const halfWidth = catalogItem.dimensions.width / 2;
      const halfDepth = catalogItem.dimensions.depth / 2;
      
      if (Math.abs(dx) <= halfWidth && Math.abs(dy) <= halfDepth) {
        clickedItem = item;
        break;
      }
    }

    if (clickedItem) {
      setSelection({ type: 'furniture', ids: [clickedItem.id] });
    } else {
      let clickedRoom: Room | null = null;
      for (const room of scene.rooms) {
        if (isPointInPolygon(worldPos, room.polygon)) {
          clickedRoom = room;
          break;
        }
      }
      
      if (clickedRoom) {
        setSelection({ type: 'room', ids: [clickedRoom.id] });
      } else {
        clearSelection();
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      const dx = e.clientX - lastMousePos.x;
      const dy = e.clientY - lastMousePos.y;
      setOffset({ x: offset.x + dx, y: offset.y + dy });
      setLastMousePos({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newScale = Math.min(200, Math.max(10, scale * delta));
    setScale(newScale);
  };

  return (
    <div ref={containerRef} className="w-full h-full relative">
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-crosshair"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      />
      
      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 shadow-lg">
        <p className="text-xs text-gray-500">2D 평면도 보기</p>
        <p className="text-xs text-gray-400 mt-1">스크롤: 확대/축소 | Alt+드래그: 이동</p>
      </div>
    </div>
  );
}

function isPointInPolygon(point: Vector2D, polygon: Vector2D[]): boolean {
  let inside = false;
  const n = polygon.length;
  
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;
    
    if (((yi > point.y) !== (yj > point.y)) &&
        (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi)) {
      inside = !inside;
    }
  }
  
  return inside;
}
