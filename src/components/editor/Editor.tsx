'use client';

import { useState, useEffect, useCallback } from 'react';
import { useEditorStore } from '@/stores/editor-store';
import { Scene3D } from './Scene3D';
import { Scene2D } from './Scene2D';
import { Toolbar } from '@/components/ui/Toolbar';
import { FurnitureCatalog } from '@/components/ui/FurnitureCatalog';
import { PropertiesPanel } from '@/components/ui/PropertiesPanel';
import { TemplateSelector } from '@/components/ui/TemplateSelector';
import { FloorPlanUpload } from '@/components/ui/FloorPlanUpload';
import { cn } from '@/lib/utils';
import { 
  PanelLeftClose, 
  PanelLeftOpen, 
  PanelRightClose, 
  PanelRightOpen,
  Layers,
  Box,
  Settings,
  Upload
} from 'lucide-react';

type LeftTab = 'furniture' | 'rooms' | 'settings';

export function Editor() {
  const { mode, selection, scene } = useEditorStore();
  const [showTemplateSelector, setShowTemplateSelector] = useState(true);
  const [showFloorPlanUpload, setShowFloorPlanUpload] = useState(false);
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [leftTab, setLeftTab] = useState<LeftTab>('furniture');
  const [focusTrigger, setFocusTrigger] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      const store = useEditorStore.getState();

      switch (e.key.toLowerCase()) {
        case 'v':
          store.setTool('select');
          break;
        case 'g':
        case 't':
          store.setTool('move');
          break;
        case 'r':
          store.setTool('rotate');
          break;
        case 'm':
          store.setTool('measure');
          break;
        case 'f':
          if (store.selection.type !== 'none') {
            setFocusTrigger(prev => prev + 1);
          }
          break;
        case 'delete':
        case 'backspace':
          if (store.selection.type === 'furniture') {
            store.selection.ids.forEach(id => store.removeFurniture(id));
          }
          break;
        case 'd':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            if (store.selection.type === 'furniture' && store.selection.ids.length === 1) {
              store.duplicateFurniture(store.selection.ids[0]);
            }
          }
          break;
        case 'z':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            if (e.shiftKey) {
              store.redo();
            } else {
              store.undo();
            }
          }
          break;
        case 'escape':
          store.clearSelection();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleCloseTemplateSelector = useCallback(() => {
    setShowTemplateSelector(false);
  }, []);

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <Toolbar />
      
      <div className="flex flex-1 overflow-hidden">
        <div
          className={cn(
            'bg-white border-r border-gray-200 transition-all duration-300 flex flex-col',
            leftPanelOpen ? 'w-72' : 'w-12'
          )}
        >
          {leftPanelOpen ? (
            <>
              <div className="flex items-center border-b border-gray-200">
                <button
                  onClick={() => setLeftTab('furniture')}
                  className={cn(
                    'flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors',
                    leftTab === 'furniture' 
                      ? 'text-blue-600 border-b-2 border-blue-600' 
                      : 'text-gray-500 hover:text-gray-700'
                  )}
                >
                  <Box size={16} />
                  가구
                </button>
                <button
                  onClick={() => setLeftTab('rooms')}
                  className={cn(
                    'flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors',
                    leftTab === 'rooms' 
                      ? 'text-blue-600 border-b-2 border-blue-600' 
                      : 'text-gray-500 hover:text-gray-700'
                  )}
                >
                  <Layers size={16} />
                  방
                </button>
                <button
                  onClick={() => setLeftPanelOpen(false)}
                  className="p-3 text-gray-400 hover:text-gray-600"
                >
                  <PanelLeftClose size={16} />
                </button>
              </div>
              
              <div className="flex-1 overflow-hidden">
                {leftTab === 'furniture' && <FurnitureCatalog />}
                {leftTab === 'rooms' && (
                  <div className="p-4">
                    <h3 className="text-sm font-medium text-gray-700 mb-3">방 목록</h3>
                    {scene.rooms.length === 0 ? (
                      <p className="text-xs text-gray-500">템플릿을 선택하거나 방을 추가하세요</p>
                    ) : (
                      <div className="space-y-2">
                        {scene.rooms.map((room) => (
                          <button
                            key={room.id}
                            onClick={() => useEditorStore.getState().setSelection({ type: 'room', ids: [room.id] })}
                            className={cn(
                              'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                              selection.type === 'room' && selection.ids.includes(room.id)
                                ? 'bg-blue-100 text-blue-700'
                                : 'hover:bg-gray-100 text-gray-700'
                            )}
                          >
                            <div className="font-medium">{room.name}</div>
                            <div className="text-xs text-gray-500">층고: {room.ceilingHeight}m</div>
                          </button>
                        ))}
                      </div>
                    )}
                    
                    <button
                      onClick={() => setShowTemplateSelector(true)}
                      className="w-full mt-4 py-2 text-sm font-medium text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
                    >
                      템플릿 불러오기
                    </button>
                    
                    <button
                      onClick={() => setShowFloorPlanUpload(true)}
                      className="w-full mt-2 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                    >
                      <Upload size={14} />
                      도면 업로드
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center py-2 gap-1">
              <button
                onClick={() => setLeftPanelOpen(true)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                <PanelLeftOpen size={16} />
              </button>
              <button
                onClick={() => { setLeftPanelOpen(true); setLeftTab('furniture'); }}
                className={cn(
                  'p-2 rounded-lg',
                  leftTab === 'furniture' ? 'text-blue-600 bg-blue-50' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                )}
              >
                <Box size={16} />
              </button>
              <button
                onClick={() => { setLeftPanelOpen(true); setLeftTab('rooms'); }}
                className={cn(
                  'p-2 rounded-lg',
                  leftTab === 'rooms' ? 'text-blue-600 bg-blue-50' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                )}
              >
                <Layers size={16} />
              </button>
            </div>
          )}
        </div>

        <div className="flex-1 relative">
          {mode === '3d' ? <Scene3D focusTrigger={focusTrigger} /> : <Scene2D />}
          
          <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 shadow-lg">
            <p className="text-xs text-gray-600">
              <span className="font-medium">{scene.furniture.length}</span> 가구 | 
              <span className="font-medium ml-1">{scene.rooms.length}</span> 방
            </p>
          </div>

          <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1.5 shadow-lg">
            <p className="text-xs text-gray-500">
              T/G: 이동 | R: 회전 | F: 포커스 | Delete: 삭제 | Ctrl+D: 복제
            </p>
          </div>
        </div>

        <div
          className={cn(
            'bg-white border-l border-gray-200 transition-all duration-300',
            rightPanelOpen ? 'w-72' : 'w-12'
          )}
        >
          {rightPanelOpen ? (
            <>
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                <h3 className="text-sm font-medium text-gray-700">속성</h3>
                <button
                  onClick={() => setRightPanelOpen(false)}
                  className="p-1 text-gray-400 hover:text-gray-600"
                >
                  <PanelRightClose size={16} />
                </button>
              </div>
              <PropertiesPanel />
            </>
          ) : (
            <div className="flex flex-col items-center py-2">
              <button
                onClick={() => setRightPanelOpen(true)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                <PanelRightOpen size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      <TemplateSelector 
        isOpen={showTemplateSelector} 
        onClose={handleCloseTemplateSelector} 
      />

      <FloorPlanUpload
        isOpen={showFloorPlanUpload}
        onClose={() => setShowFloorPlanUpload(false)}
      />
    </div>
  );
}
