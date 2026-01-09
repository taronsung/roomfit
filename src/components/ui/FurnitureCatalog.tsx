'use client';

import { useState, useMemo } from 'react';
import { useEditorStore } from '@/stores/editor-store';
import { furnitureCatalog, categoryNames, getFurnitureByCategory } from '@/data/furniture-catalog';
import { FurnitureCategory, FurnitureCatalogItem } from '@/types';
import { cn } from '@/lib/utils';
import { Search, Plus, ChevronDown, ChevronRight, Sofa, Lamp, BedDouble, UtensilsCrossed, Bath, Package, Flower2, Link } from 'lucide-react';
import { AddFromLinkDialog } from './AddFromLinkDialog';

const categoryIcons: Record<FurnitureCategory, React.ReactNode> = {
  seating: <Sofa size={16} />,
  tables: <UtensilsCrossed size={16} />,
  storage: <Package size={16} />,
  beds: <BedDouble size={16} />,
  lighting: <Lamp size={16} />,
  decor: <Flower2 size={16} />,
  appliances: <Package size={16} />,
  bathroom: <Bath size={16} />,
  outdoor: <Flower2 size={16} />,
};

interface FurnitureCardProps {
  item: FurnitureCatalogItem;
}

function FurnitureCard({ item }: FurnitureCardProps) {
  const { addFurniture } = useEditorStore();
  const [isAdding, setIsAdding] = useState(false);

  const handleAdd = () => {
    setIsAdding(true);
    addFurniture(item.id, item.name, item.dimensions, { x: 0, y: 0, z: 0 });
    setTimeout(() => setIsAdding(false), 200);
  };

  const formatDimension = (dim: number) => `${Math.round(dim * 100)}cm`;

  return (
    <div 
      className={cn(
        'group relative bg-white rounded-lg border border-gray-200 overflow-hidden',
        'hover:border-blue-300 hover:shadow-md transition-all cursor-pointer'
      )}
      onClick={handleAdd}
    >
      <div className="aspect-square bg-gray-100 flex items-center justify-center">
        <div className="w-16 h-16 bg-gray-300 rounded-lg flex items-center justify-center text-gray-500">
          {categoryIcons[item.category]}
        </div>
      </div>
      
      <div className="p-2">
        <h4 className="text-xs font-medium text-gray-900 truncate">{item.nameKo}</h4>
        <p className="text-[10px] text-gray-500 mt-0.5">
          {formatDimension(item.dimensions.width)} × {formatDimension(item.dimensions.depth)} × {formatDimension(item.dimensions.height)}
        </p>
      </div>

      <button
        className={cn(
          'absolute top-2 right-2 w-6 h-6 rounded-full bg-blue-500 text-white',
          'flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity',
          'hover:bg-blue-600 active:scale-90',
          isAdding && 'bg-green-500'
        )}
        onClick={(e) => {
          e.stopPropagation();
          handleAdd();
        }}
      >
        <Plus size={14} />
      </button>
    </div>
  );
}

interface CategorySectionProps {
  category: FurnitureCategory;
  items: FurnitureCatalogItem[];
  isExpanded: boolean;
  onToggle: () => void;
}

function CategorySection({ category, items, isExpanded, onToggle }: CategorySectionProps) {
  return (
    <div className="border-b border-gray-100 last:border-b-0">
      <button
        className="w-full flex items-center gap-2 px-3 py-2.5 hover:bg-gray-50 transition-colors"
        onClick={onToggle}
      >
        <span className="text-gray-500">{categoryIcons[category]}</span>
        <span className="flex-1 text-left text-sm font-medium text-gray-700">
          {categoryNames[category].ko}
        </span>
        <span className="text-xs text-gray-400">{items.length}</span>
        {isExpanded ? <ChevronDown size={16} className="text-gray-400" /> : <ChevronRight size={16} className="text-gray-400" />}
      </button>
      
      {isExpanded && (
        <div className="grid grid-cols-2 gap-2 p-2 bg-gray-50">
          {items.map((item) => (
            <FurnitureCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

export function FurnitureCatalog() {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Set<FurnitureCategory>>(
    new Set(['seating', 'tables'])
  );
  const [showAddFromLink, setShowAddFromLink] = useState(false);

  const categories: FurnitureCategory[] = [
    'seating',
    'tables',
    'storage',
    'beds',
    'lighting',
    'decor',
    'appliances',
    'bathroom',
  ];

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return null;
    
    const query = searchQuery.toLowerCase();
    return furnitureCatalog.filter(
      item =>
        item.name.toLowerCase().includes(query) ||
        item.nameKo.includes(searchQuery) ||
        item.tags.some(tag => tag.includes(query))
    );
  }, [searchQuery]);

  const toggleCategory = (category: FurnitureCategory) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-gray-200 space-y-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            placeholder="가구 검색..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <button
          onClick={() => setShowAddFromLink(true)}
          className="w-full flex items-center justify-center gap-2 py-2 text-sm font-medium text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
        >
          <Link size={14} />
          링크로 가구 추가
        </button>
      </div>
      
      <AddFromLinkDialog 
        isOpen={showAddFromLink} 
        onClose={() => setShowAddFromLink(false)} 
      />

      <div className="flex-1 overflow-y-auto">
        {filteredItems ? (
          <div className="p-2">
            <p className="text-xs text-gray-500 mb-2 px-1">
              {filteredItems.length}개의 검색 결과
            </p>
            <div className="grid grid-cols-2 gap-2">
              {filteredItems.map((item) => (
                <FurnitureCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        ) : (
          categories.map((category) => (
            <CategorySection
              key={category}
              category={category}
              items={getFurnitureByCategory(category)}
              isExpanded={expandedCategories.has(category)}
              onToggle={() => toggleCategory(category)}
            />
          ))
        )}
      </div>
    </div>
  );
}
