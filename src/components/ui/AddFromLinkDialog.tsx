'use client';

import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Link, X, Loader2, Plus, ExternalLink } from 'lucide-react';
import { useEditorStore } from '@/stores/editor-store';
import { cn } from '@/lib/utils';

interface AddFromLinkDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES = [
  { value: 'seating', label: '의자/소파' },
  { value: 'tables', label: '테이블' },
  { value: 'storage', label: '수납' },
  { value: 'beds', label: '침대' },
  { value: 'lighting', label: '조명' },
  { value: 'decor', label: '데코' },
  { value: 'appliances', label: '가전' },
];

export function AddFromLinkDialog({ isOpen, onClose }: AddFromLinkDialogProps) {
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState('seating');
  const [widthCm, setWidthCm] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [depthCm, setDepthCm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);

  const { addFurniture } = useEditorStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/furniture/from-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url,
          category,
          dimensionsOverride: {
            widthCm: widthCm ? parseFloat(widthCm) : undefined,
            heightCm: heightCm ? parseFloat(heightCm) : undefined,
            depthCm: depthCm ? parseFloat(depthCm) : undefined,
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to add furniture');
      }

      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddToScene = () => {
    if (!result?.product) return;

    const product = result.product;
    const dimensions = {
      width: (product.widthCm || 100) / 100,
      height: (product.heightCm || 100) / 100,
      depth: (product.depthCm || 100) / 100,
    };

    addFurniture(
      `db-${product.id}`,
      product.name,
      dimensions,
      { x: 0, y: 0, z: 0 }
    );

    onClose();
    setUrl('');
    setResult(null);
  };

  const handleClose = () => {
    onClose();
    setUrl('');
    setError(null);
    setResult(null);
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl shadow-xl z-50 w-full max-w-md p-6">
          <div className="flex items-center justify-between mb-4">
            <Dialog.Title className="text-lg font-semibold text-gray-900">
              링크로 가구 추가
            </Dialog.Title>
            <Dialog.Close className="p-1 hover:bg-gray-100 rounded-lg">
              <X size={20} className="text-gray-500" />
            </Dialog.Close>
          </div>

          {!result ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  상품 URL
                </label>
                <div className="relative">
                  <Link size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://www.ikea.com/kr/ko/p/..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  IKEA, Wayfair, 쿠팡 등의 상품 링크를 붙여넣으세요
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  카테고리
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  크기 (선택사항)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <input
                      type="number"
                      value={widthCm}
                      onChange={(e) => setWidthCm(e.target.value)}
                      placeholder="가로 cm"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                  <div>
                    <input
                      type="number"
                      value={depthCm}
                      onChange={(e) => setDepthCm(e.target.value)}
                      placeholder="세로 cm"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                  <div>
                    <input
                      type="number"
                      value={heightCm}
                      onChange={(e) => setHeightCm(e.target.value)}
                      placeholder="높이 cm"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || !url}
                className={cn(
                  'w-full py-2.5 rounded-lg font-medium transition-colors flex items-center justify-center gap-2',
                  isLoading || !url
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-blue-500 text-white hover:bg-blue-600'
                )}
              >
                {isLoading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    가져오는 중...
                  </>
                ) : (
                  <>
                    <Link size={18} />
                    링크에서 가져오기
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                {result.product.thumbnailUrl && (
                  <img
                    src={result.product.thumbnailUrl}
                    alt={result.product.name}
                    className="w-full h-32 object-contain mb-3 rounded"
                  />
                )}
                <h3 className="font-medium text-gray-900 line-clamp-2">
                  {result.product.name}
                </h3>
                {result.product.brand && (
                  <p className="text-sm text-gray-500">{result.product.brand}</p>
                )}
                {result.product.priceAmount && (
                  <p className="text-sm font-medium text-blue-600 mt-1">
                    {result.product.priceAmount.toLocaleString()}{result.product.priceCurrency}
                  </p>
                )}
                <a
                  href={result.product.canonicalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-blue-500 mt-2"
                >
                  <ExternalLink size={12} />
                  원본 페이지 보기
                </a>
              </div>

              {result.isExisting && (
                <p className="text-sm text-amber-600 bg-amber-50 p-2 rounded">
                  이미 데이터베이스에 있는 상품입니다
                </p>
              )}

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setResult(null);
                    setUrl('');
                  }}
                  className="flex-1 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  다른 링크 추가
                </button>
                <button
                  onClick={handleAddToScene}
                  className="flex-1 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
                >
                  <Plus size={18} />
                  장면에 추가
                </button>
              </div>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
