'use client';

import { useState, useCallback, useRef } from 'react';
import { useEditorStore } from '@/stores/editor-store';
import { Room, Vector2D } from '@/types';
import { generateId } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { 
  Upload, 
  Image as ImageIcon, 
  X, 
  Loader2, 
  Check, 
  Wand2,
  ArrowRight,
  ZoomIn,
  ZoomOut,
  RotateCcw
} from 'lucide-react';

interface FloorPlanUploadProps {
  isOpen: boolean;
  onClose: () => void;
}

interface DetectedRoom {
  id: string;
  name: string;
  type: string;
  polygon: Vector2D[];
  ceilingHeight: number;
}

export function FloorPlanUpload({ isOpen, onClose }: FloorPlanUploadProps) {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [detectedRooms, setDetectedRooms] = useState<DetectedRoom[]>([]);
  const [ceilingHeight, setCeilingHeight] = useState(2.4);
  const [scale, setScale] = useState(1);
  const [step, setStep] = useState<'upload' | 'adjust' | 'confirm'>('upload');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { loadScene, scene } = useEditorStore();

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setUploadedImage(event.target?.result as string);
      setStep('adjust');
      simulateFloorPlanParsing();
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file || !file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setUploadedImage(event.target?.result as string);
      setStep('adjust');
      simulateFloorPlanParsing();
    };
    reader.readAsDataURL(file);
  }, []);

  const simulateFloorPlanParsing = () => {
    setIsProcessing(true);
    
    setTimeout(() => {
      const mockRooms: DetectedRoom[] = [
        {
          id: generateId(),
          name: '거실',
          type: 'living_room',
          polygon: [
            { x: 0, y: 0 },
            { x: 5, y: 0 },
            { x: 5, y: 4 },
            { x: 0, y: 4 },
          ],
          ceilingHeight: 2.4,
        },
        {
          id: generateId(),
          name: '안방',
          type: 'bedroom',
          polygon: [
            { x: 5.3, y: 0 },
            { x: 8.5, y: 0 },
            { x: 8.5, y: 3.5 },
            { x: 5.3, y: 3.5 },
          ],
          ceilingHeight: 2.4,
        },
        {
          id: generateId(),
          name: '주방',
          type: 'kitchen',
          polygon: [
            { x: 0, y: 4.3 },
            { x: 3, y: 4.3 },
            { x: 3, y: 6.5 },
            { x: 0, y: 6.5 },
          ],
          ceilingHeight: 2.4,
        },
        {
          id: generateId(),
          name: '욕실',
          type: 'bathroom',
          polygon: [
            { x: 3.3, y: 4.3 },
            { x: 5, y: 4.3 },
            { x: 5, y: 6.5 },
            { x: 3.3, y: 6.5 },
          ],
          ceilingHeight: 2.3,
        },
      ];
      
      setDetectedRooms(mockRooms);
      setIsProcessing(false);
      setStep('confirm');
    }, 2000);
  };

  const handleApply = () => {
    const scaledRooms: Room[] = detectedRooms.map((room) => ({
      id: room.id,
      name: room.name,
      type: room.type as any,
      polygon: room.polygon.map(p => ({ x: p.x * scale, y: p.y * scale })),
      walls: room.polygon.map((start, i) => {
        const end = room.polygon[(i + 1) % room.polygon.length];
        return {
          id: generateId(),
          start: { x: start.x * scale, y: start.y * scale },
          end: { x: end.x * scale, y: end.y * scale },
          height: ceilingHeight,
          thickness: 0.15,
          openings: [],
          materialId: 'default-wall',
        };
      }),
      ceilingHeight,
      floorMaterialId: room.type === 'bathroom' ? 'bathroom-tile-white' : 'default-floor',
      ceilingMaterialId: 'default-ceiling',
    }));

    loadScene({
      ...scene,
      rooms: scaledRooms,
      furniture: [],
    });
    
    onClose();
    resetState();
  };

  const resetState = () => {
    setUploadedImage(null);
    setDetectedRooms([]);
    setStep('upload');
    setScale(1);
    setCeilingHeight(2.4);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div>
            <h2 className="text-xl font-bold text-gray-900">평면도 업로드</h2>
            <p className="text-sm text-gray-500 mt-1">
              {step === 'upload' && '평면도 이미지를 업로드하세요'}
              {step === 'adjust' && 'AI가 평면도를 분석하고 있습니다...'}
              {step === 'confirm' && '검출된 방을 확인하고 조정하세요'}
            </p>
          </div>
          <button
            onClick={() => { onClose(); resetState(); }}
            className="p-2 hover:bg-white/50 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          {step === 'upload' && (
            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              className={cn(
                'border-2 border-dashed rounded-xl p-12 text-center transition-all cursor-pointer',
                'hover:border-blue-400 hover:bg-blue-50/50',
                'border-gray-300 bg-gray-50'
              )}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Upload size={32} className="text-blue-500" />
              </div>
              
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                평면도 이미지를 드래그하거나 클릭하여 업로드
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                JPG, PNG, PDF 형식 지원 (최대 20MB)
              </p>
              
              <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
                <ImageIcon size={14} />
                <span>AI가 자동으로 방, 문, 창문을 인식합니다</span>
              </div>
            </div>
          )}

          {step === 'adjust' && isProcessing && (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="relative">
                <div className="w-24 h-24 border-4 border-blue-100 rounded-full" />
                <div className="absolute inset-0 w-24 h-24 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                <Wand2 className="absolute inset-0 m-auto text-blue-500" size={32} />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mt-8 mb-2">
                AI가 평면도를 분석하고 있습니다
              </h3>
              <p className="text-sm text-gray-500">
                벽, 방, 문, 창문을 자동으로 인식하는 중...
              </p>
            </div>
          )}

          {step === 'confirm' && (
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-4">
                {uploadedImage && (
                  <div className="relative rounded-xl overflow-hidden border border-gray-200">
                    <img 
                      src={uploadedImage} 
                      alt="Floor plan" 
                      className="w-full h-auto"
                    />
                    <div className="absolute top-2 right-2 flex gap-1">
                      <button className="p-2 bg-white/90 rounded-lg shadow hover:bg-white">
                        <ZoomIn size={16} />
                      </button>
                      <button className="p-2 bg-white/90 rounded-lg shadow hover:bg-white">
                        <ZoomOut size={16} />
                      </button>
                      <button className="p-2 bg-white/90 rounded-lg shadow hover:bg-white">
                        <RotateCcw size={16} />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-green-700 mb-2">
                    <Check size={18} />
                    <span className="font-medium">{detectedRooms.length}개의 방이 감지되었습니다</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">층고 (Ceiling Height)</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="2.0"
                      max="4.0"
                      step="0.1"
                      value={ceilingHeight}
                      onChange={(e) => setCeilingHeight(parseFloat(e.target.value))}
                      className="flex-1"
                    />
                    <span className="w-16 text-center font-mono text-sm">{ceilingHeight}m</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">스케일 조정</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="0.5"
                      max="2.0"
                      step="0.1"
                      value={scale}
                      onChange={(e) => setScale(parseFloat(e.target.value))}
                      className="flex-1"
                    />
                    <span className="w-16 text-center font-mono text-sm">{scale}x</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">감지된 방</label>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {detectedRooms.map((room) => (
                      <div 
                        key={room.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div>
                          <span className="font-medium text-gray-800">{room.name}</span>
                          <span className="text-xs text-gray-500 ml-2">({room.type})</span>
                        </div>
                        <input
                          type="text"
                          value={room.name}
                          onChange={(e) => {
                            setDetectedRooms(rooms => 
                              rooms.map(r => r.id === room.id ? { ...r, name: e.target.value } : r)
                            );
                          }}
                          className="w-24 px-2 py-1 text-sm border rounded"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between p-6 border-t border-gray-100 bg-gray-50">
          <button
            onClick={() => { 
              if (step === 'confirm') setStep('upload');
              else { onClose(); resetState(); }
            }}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
          >
            {step === 'confirm' ? '다시 업로드' : '취소'}
          </button>
          
          {step === 'confirm' && (
            <button
              onClick={handleApply}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg font-medium hover:from-blue-600 hover:to-indigo-600 transition-all shadow-lg shadow-blue-500/25"
            >
              3D로 변환하기
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
