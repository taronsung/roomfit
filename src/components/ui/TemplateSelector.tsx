'use client';

import { useState } from 'react';
import { useEditorStore } from '@/stores/editor-store';
import { apartmentTemplates, getTemplateById } from '@/data/templates';
import { cn } from '@/lib/utils';
import { X, Home, Check, ArrowRight } from 'lucide-react';

interface TemplateSelectorProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TemplateSelector({ isOpen, onClose }: TemplateSelectorProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { loadScene, resetScene, scene } = useEditorStore();

  if (!isOpen) return null;

  const handleSelectTemplate = (templateId: string) => {
    setSelectedId(templateId);
  };

  const handleApplyTemplate = () => {
    if (!selectedId) return;
    
    const template = getTemplateById(selectedId);
    if (template) {
      loadScene({
        ...scene,
        rooms: template.rooms,
        furniture: template.defaultFurniture || [],
      });
      onClose();
    }
  };

  const handleStartEmpty = () => {
    resetScene();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900">템플릿 선택</h2>
            <p className="text-sm text-gray-500 mt-1">시작할 평형을 선택하세요</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[60vh]">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {apartmentTemplates.map((template) => (
              <button
                key={template.id}
                onClick={() => handleSelectTemplate(template.id)}
                className={cn(
                  'relative p-4 rounded-xl border-2 text-left transition-all',
                  'hover:border-blue-300 hover:shadow-md',
                  selectedId === template.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 bg-white'
                )}
              >
                {selectedId === template.id && (
                  <div className="absolute top-2 right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                    <Check size={14} className="text-white" />
                  </div>
                )}
                
                <div className="w-full aspect-video bg-gray-100 rounded-lg mb-3 flex items-center justify-center">
                  <Home size={32} className="text-gray-400" />
                </div>
                
                <h3 className="font-medium text-gray-900">{template.nameKo}</h3>
                <p className="text-sm text-gray-500 mt-1">{template.pyeong}평</p>
                <p className="text-xs text-gray-400 mt-1">{template.description}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between p-6 border-t border-gray-100 bg-gray-50">
          <button
            onClick={handleStartEmpty}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
          >
            빈 캔버스로 시작
          </button>
          
          <button
            onClick={handleApplyTemplate}
            disabled={!selectedId}
            className={cn(
              'flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium transition-all',
              selectedId
                ? 'bg-blue-500 text-white hover:bg-blue-600'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            )}
          >
            템플릿 적용
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
