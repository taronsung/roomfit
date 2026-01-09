import { FurnitureCatalogItem, FurnitureCategory } from '@/types';

// Furniture catalog with real dimensions (in meters)
export const furnitureCatalog: FurnitureCatalogItem[] = [
  // ============================================
  // SEATING
  // ============================================
  {
    id: 'sofa-3seat-modern',
    name: '3-Seater Modern Sofa',
    nameKo: '3인용 모던 소파',
    category: 'seating',
    subcategory: 'sofas',
    dimensions: { width: 2.2, height: 0.85, depth: 0.95 },
    thumbnailUrl: '/thumbnails/sofa-3seat.png',
    defaultMaterials: { fabric: 'gray-fabric' },
    tags: ['living_room', 'modern', 'comfortable'],
  },
  {
    id: 'sofa-2seat-modern',
    name: '2-Seater Loveseat',
    nameKo: '2인용 러브시트 소파',
    category: 'seating',
    subcategory: 'sofas',
    dimensions: { width: 1.6, height: 0.85, depth: 0.95 },
    thumbnailUrl: '/thumbnails/sofa-2seat.png',
    defaultMaterials: { fabric: 'beige-fabric' },
    tags: ['living_room', 'modern', 'compact'],
  },
  {
    id: 'armchair-classic',
    name: 'Classic Armchair',
    nameKo: '클래식 암체어',
    category: 'seating',
    subcategory: 'chairs',
    dimensions: { width: 0.85, height: 0.95, depth: 0.9 },
    thumbnailUrl: '/thumbnails/armchair.png',
    defaultMaterials: { fabric: 'brown-leather' },
    tags: ['living_room', 'classic', 'accent'],
  },
  {
    id: 'dining-chair',
    name: 'Dining Chair',
    nameKo: '다이닝 체어',
    category: 'seating',
    subcategory: 'dining_chairs',
    dimensions: { width: 0.45, height: 0.85, depth: 0.52 },
    thumbnailUrl: '/thumbnails/dining-chair.png',
    defaultMaterials: { seat: 'white-fabric', legs: 'oak-wood' },
    tags: ['dining', 'modern', 'stackable'],
  },
  {
    id: 'office-chair',
    name: 'Ergonomic Office Chair',
    nameKo: '인체공학 오피스 체어',
    category: 'seating',
    subcategory: 'office_chairs',
    dimensions: { width: 0.65, height: 1.15, depth: 0.65 },
    thumbnailUrl: '/thumbnails/office-chair.png',
    defaultMaterials: { mesh: 'black-mesh' },
    tags: ['office', 'ergonomic', 'adjustable'],
  },

  // ============================================
  // TABLES
  // ============================================
  {
    id: 'dining-table-6',
    name: '6-Person Dining Table',
    nameKo: '6인용 다이닝 테이블',
    category: 'tables',
    subcategory: 'dining_tables',
    dimensions: { width: 1.8, height: 0.75, depth: 0.9 },
    thumbnailUrl: '/thumbnails/dining-table-6.png',
    defaultMaterials: { top: 'walnut-wood', legs: 'black-metal' },
    tags: ['dining', 'family', 'modern'],
  },
  {
    id: 'dining-table-4',
    name: '4-Person Dining Table',
    nameKo: '4인용 다이닝 테이블',
    category: 'tables',
    subcategory: 'dining_tables',
    dimensions: { width: 1.4, height: 0.75, depth: 0.8 },
    thumbnailUrl: '/thumbnails/dining-table-4.png',
    defaultMaterials: { top: 'oak-wood', legs: 'oak-wood' },
    tags: ['dining', 'compact', 'modern'],
  },
  {
    id: 'coffee-table-rect',
    name: 'Rectangular Coffee Table',
    nameKo: '직사각 커피 테이블',
    category: 'tables',
    subcategory: 'coffee_tables',
    dimensions: { width: 1.2, height: 0.45, depth: 0.6 },
    thumbnailUrl: '/thumbnails/coffee-table-rect.png',
    defaultMaterials: { top: 'marble-white', legs: 'gold-metal' },
    tags: ['living_room', 'elegant', 'modern'],
  },
  {
    id: 'coffee-table-round',
    name: 'Round Coffee Table',
    nameKo: '원형 커피 테이블',
    category: 'tables',
    subcategory: 'coffee_tables',
    dimensions: { width: 0.8, height: 0.42, depth: 0.8 },
    thumbnailUrl: '/thumbnails/coffee-table-round.png',
    defaultMaterials: { top: 'walnut-wood', legs: 'black-metal' },
    tags: ['living_room', 'cozy', 'scandinavian'],
  },
  {
    id: 'side-table',
    name: 'Side Table',
    nameKo: '사이드 테이블',
    category: 'tables',
    subcategory: 'side_tables',
    dimensions: { width: 0.45, height: 0.55, depth: 0.45 },
    thumbnailUrl: '/thumbnails/side-table.png',
    defaultMaterials: { all: 'white-lacquer' },
    tags: ['living_room', 'bedroom', 'minimal'],
  },
  {
    id: 'desk-work',
    name: 'Work Desk',
    nameKo: '업무용 책상',
    category: 'tables',
    subcategory: 'desks',
    dimensions: { width: 1.4, height: 0.75, depth: 0.7 },
    thumbnailUrl: '/thumbnails/work-desk.png',
    defaultMaterials: { top: 'oak-wood', legs: 'white-metal' },
    tags: ['office', 'home_office', 'modern'],
  },
  {
    id: 'console-table',
    name: 'Console Table',
    nameKo: '콘솔 테이블',
    category: 'tables',
    subcategory: 'console_tables',
    dimensions: { width: 1.2, height: 0.8, depth: 0.35 },
    thumbnailUrl: '/thumbnails/console-table.png',
    defaultMaterials: { all: 'walnut-wood' },
    tags: ['entrance', 'hallway', 'decorative'],
  },

  // ============================================
  // STORAGE
  // ============================================
  {
    id: 'bookshelf-tall',
    name: 'Tall Bookshelf',
    nameKo: '키큰 책장',
    category: 'storage',
    subcategory: 'bookshelves',
    dimensions: { width: 0.8, height: 2.0, depth: 0.35 },
    thumbnailUrl: '/thumbnails/bookshelf-tall.png',
    defaultMaterials: { all: 'oak-wood' },
    tags: ['living_room', 'study', 'storage'],
  },
  {
    id: 'bookshelf-wide',
    name: 'Wide Bookshelf',
    nameKo: '넓은 책장',
    category: 'storage',
    subcategory: 'bookshelves',
    dimensions: { width: 1.6, height: 1.8, depth: 0.35 },
    thumbnailUrl: '/thumbnails/bookshelf-wide.png',
    defaultMaterials: { all: 'white-lacquer' },
    tags: ['living_room', 'study', 'display'],
  },
  {
    id: 'tv-stand',
    name: 'TV Stand',
    nameKo: 'TV 거치대',
    category: 'storage',
    subcategory: 'media',
    dimensions: { width: 1.8, height: 0.5, depth: 0.4 },
    thumbnailUrl: '/thumbnails/tv-stand.png',
    defaultMaterials: { body: 'walnut-wood', doors: 'white-lacquer' },
    tags: ['living_room', 'media', 'modern'],
  },
  {
    id: 'wardrobe-double',
    name: 'Double Door Wardrobe',
    nameKo: '양문형 옷장',
    category: 'storage',
    subcategory: 'wardrobes',
    dimensions: { width: 1.2, height: 2.2, depth: 0.6 },
    thumbnailUrl: '/thumbnails/wardrobe-double.png',
    defaultMaterials: { all: 'white-lacquer' },
    tags: ['bedroom', 'storage', 'clothes'],
  },
  {
    id: 'dresser-6drawer',
    name: '6-Drawer Dresser',
    nameKo: '6단 서랍장',
    category: 'storage',
    subcategory: 'dressers',
    dimensions: { width: 1.2, height: 0.8, depth: 0.45 },
    thumbnailUrl: '/thumbnails/dresser.png',
    defaultMaterials: { all: 'oak-wood' },
    tags: ['bedroom', 'storage', 'clothes'],
  },
  {
    id: 'shoe-cabinet',
    name: 'Shoe Cabinet',
    nameKo: '신발장',
    category: 'storage',
    subcategory: 'entryway',
    dimensions: { width: 1.0, height: 1.2, depth: 0.35 },
    thumbnailUrl: '/thumbnails/shoe-cabinet.png',
    defaultMaterials: { all: 'white-lacquer' },
    tags: ['entrance', 'storage', 'shoes'],
  },

  // ============================================
  // BEDS
  // ============================================
  {
    id: 'bed-queen',
    name: 'Queen Size Bed',
    nameKo: '퀸 사이즈 침대',
    category: 'beds',
    subcategory: 'beds',
    dimensions: { width: 1.6, height: 1.1, depth: 2.1 },
    thumbnailUrl: '/thumbnails/bed-queen.png',
    defaultMaterials: { frame: 'oak-wood', headboard: 'gray-fabric' },
    tags: ['bedroom', 'sleep', 'queen'],
  },
  {
    id: 'bed-king',
    name: 'King Size Bed',
    nameKo: '킹 사이즈 침대',
    category: 'beds',
    subcategory: 'beds',
    dimensions: { width: 1.9, height: 1.1, depth: 2.1 },
    thumbnailUrl: '/thumbnails/bed-king.png',
    defaultMaterials: { frame: 'walnut-wood', headboard: 'beige-fabric' },
    tags: ['bedroom', 'sleep', 'king', 'luxury'],
  },
  {
    id: 'bed-single',
    name: 'Single Bed',
    nameKo: '싱글 침대',
    category: 'beds',
    subcategory: 'beds',
    dimensions: { width: 1.0, height: 0.9, depth: 2.0 },
    thumbnailUrl: '/thumbnails/bed-single.png',
    defaultMaterials: { all: 'white-lacquer' },
    tags: ['bedroom', 'kids', 'single', 'compact'],
  },
  {
    id: 'nightstand',
    name: 'Nightstand',
    nameKo: '협탁',
    category: 'beds',
    subcategory: 'nightstands',
    dimensions: { width: 0.5, height: 0.55, depth: 0.4 },
    thumbnailUrl: '/thumbnails/nightstand.png',
    defaultMaterials: { all: 'oak-wood' },
    tags: ['bedroom', 'storage', 'bedside'],
  },

  // ============================================
  // LIGHTING
  // ============================================
  {
    id: 'floor-lamp-arc',
    name: 'Arc Floor Lamp',
    nameKo: '아크형 플로어 램프',
    category: 'lighting',
    subcategory: 'floor_lamps',
    dimensions: { width: 0.4, height: 1.8, depth: 0.4 },
    thumbnailUrl: '/thumbnails/floor-lamp-arc.png',
    defaultMaterials: { shade: 'white-fabric', stand: 'brass-metal' },
    tags: ['living_room', 'reading', 'accent'],
  },
  {
    id: 'floor-lamp-tripod',
    name: 'Tripod Floor Lamp',
    nameKo: '삼각대 플로어 램프',
    category: 'lighting',
    subcategory: 'floor_lamps',
    dimensions: { width: 0.5, height: 1.5, depth: 0.5 },
    thumbnailUrl: '/thumbnails/floor-lamp-tripod.png',
    defaultMaterials: { shade: 'white-fabric', legs: 'oak-wood' },
    tags: ['living_room', 'scandinavian', 'cozy'],
  },
  {
    id: 'table-lamp',
    name: 'Table Lamp',
    nameKo: '테이블 램프',
    category: 'lighting',
    subcategory: 'table_lamps',
    dimensions: { width: 0.3, height: 0.5, depth: 0.3 },
    thumbnailUrl: '/thumbnails/table-lamp.png',
    defaultMaterials: { shade: 'white-fabric', base: 'ceramic-white' },
    tags: ['bedroom', 'desk', 'accent'],
  },
  {
    id: 'pendant-light',
    name: 'Pendant Light',
    nameKo: '펜던트 조명',
    category: 'lighting',
    subcategory: 'pendant',
    dimensions: { width: 0.4, height: 0.3, depth: 0.4 },
    thumbnailUrl: '/thumbnails/pendant-light.png',
    defaultMaterials: { shade: 'black-metal' },
    tags: ['dining', 'kitchen', 'modern'],
  },

  // ============================================
  // DECOR
  // ============================================
  {
    id: 'rug-rect-large',
    name: 'Large Area Rug',
    nameKo: '대형 러그',
    category: 'decor',
    subcategory: 'rugs',
    dimensions: { width: 2.4, height: 0.02, depth: 1.7 },
    thumbnailUrl: '/thumbnails/rug-large.png',
    defaultMaterials: { all: 'gray-fabric' },
    tags: ['living_room', 'cozy', 'floor'],
  },
  {
    id: 'rug-rect-medium',
    name: 'Medium Area Rug',
    nameKo: '중형 러그',
    category: 'decor',
    subcategory: 'rugs',
    dimensions: { width: 1.8, height: 0.02, depth: 1.2 },
    thumbnailUrl: '/thumbnails/rug-medium.png',
    defaultMaterials: { all: 'beige-fabric' },
    tags: ['bedroom', 'living_room', 'floor'],
  },
  {
    id: 'plant-large',
    name: 'Large Indoor Plant',
    nameKo: '대형 실내 화분',
    category: 'decor',
    subcategory: 'plants',
    dimensions: { width: 0.6, height: 1.5, depth: 0.6 },
    thumbnailUrl: '/thumbnails/plant-large.png',
    defaultMaterials: { pot: 'white-ceramic' },
    tags: ['living_room', 'natural', 'accent'],
  },
  {
    id: 'plant-small',
    name: 'Small Indoor Plant',
    nameKo: '소형 실내 화분',
    category: 'decor',
    subcategory: 'plants',
    dimensions: { width: 0.25, height: 0.4, depth: 0.25 },
    thumbnailUrl: '/thumbnails/plant-small.png',
    defaultMaterials: { pot: 'terracotta' },
    tags: ['desk', 'shelf', 'accent'],
  },
  {
    id: 'mirror-wall',
    name: 'Wall Mirror',
    nameKo: '벽걸이 거울',
    category: 'decor',
    subcategory: 'mirrors',
    dimensions: { width: 0.6, height: 1.5, depth: 0.05 },
    thumbnailUrl: '/thumbnails/mirror-wall.png',
    defaultMaterials: { frame: 'gold-metal' },
    tags: ['bedroom', 'entrance', 'decorative'],
  },

  // ============================================
  // APPLIANCES
  // ============================================
  {
    id: 'tv-55inch',
    name: '55" Smart TV',
    nameKo: '55인치 스마트 TV',
    category: 'appliances',
    subcategory: 'electronics',
    dimensions: { width: 1.24, height: 0.72, depth: 0.08 },
    thumbnailUrl: '/thumbnails/tv-55.png',
    defaultMaterials: { all: 'black-plastic' },
    tags: ['living_room', 'media', 'entertainment'],
  },
  {
    id: 'tv-65inch',
    name: '65" Smart TV',
    nameKo: '65인치 스마트 TV',
    category: 'appliances',
    subcategory: 'electronics',
    dimensions: { width: 1.45, height: 0.84, depth: 0.08 },
    thumbnailUrl: '/thumbnails/tv-65.png',
    defaultMaterials: { all: 'black-plastic' },
    tags: ['living_room', 'media', 'entertainment'],
  },
  {
    id: 'refrigerator',
    name: 'Double Door Refrigerator',
    nameKo: '양문형 냉장고',
    category: 'appliances',
    subcategory: 'kitchen',
    dimensions: { width: 0.9, height: 1.8, depth: 0.7 },
    thumbnailUrl: '/thumbnails/refrigerator.png',
    defaultMaterials: { all: 'stainless-steel' },
    tags: ['kitchen', 'appliance', 'essential'],
  },
  {
    id: 'washing-machine',
    name: 'Washing Machine',
    nameKo: '세탁기',
    category: 'appliances',
    subcategory: 'laundry',
    dimensions: { width: 0.6, height: 0.85, depth: 0.6 },
    thumbnailUrl: '/thumbnails/washing-machine.png',
    defaultMaterials: { all: 'white-plastic' },
    tags: ['laundry', 'appliance', 'essential'],
  },
  {
    id: 'air-conditioner',
    name: 'Wall Air Conditioner',
    nameKo: '벽걸이 에어컨',
    category: 'appliances',
    subcategory: 'hvac',
    dimensions: { width: 0.9, height: 0.3, depth: 0.25 },
    thumbnailUrl: '/thumbnails/air-conditioner.png',
    defaultMaterials: { all: 'white-plastic' },
    tags: ['living_room', 'bedroom', 'climate'],
  },

  // ============================================
  // BATHROOM
  // ============================================
  {
    id: 'bathtub',
    name: 'Freestanding Bathtub',
    nameKo: '독립형 욕조',
    category: 'bathroom',
    subcategory: 'bathtubs',
    dimensions: { width: 0.8, height: 0.6, depth: 1.7 },
    thumbnailUrl: '/thumbnails/bathtub.png',
    defaultMaterials: { all: 'white-ceramic' },
    tags: ['bathroom', 'luxury', 'relaxation'],
  },
  {
    id: 'toilet',
    name: 'Modern Toilet',
    nameKo: '양변기',
    category: 'bathroom',
    subcategory: 'toilets',
    dimensions: { width: 0.4, height: 0.8, depth: 0.7 },
    thumbnailUrl: '/thumbnails/toilet.png',
    defaultMaterials: { all: 'white-ceramic' },
    tags: ['bathroom', 'essential'],
  },
  {
    id: 'sink-vanity',
    name: 'Vanity Sink',
    nameKo: '세면대',
    category: 'bathroom',
    subcategory: 'sinks',
    dimensions: { width: 0.8, height: 0.85, depth: 0.5 },
    thumbnailUrl: '/thumbnails/sink-vanity.png',
    defaultMaterials: { top: 'white-ceramic', cabinet: 'oak-wood' },
    tags: ['bathroom', 'essential', 'storage'],
  },
];

// Get furniture by category
export function getFurnitureByCategory(category: FurnitureCategory): FurnitureCatalogItem[] {
  return furnitureCatalog.filter(item => item.category === category);
}

// Search furniture
export function searchFurniture(query: string): FurnitureCatalogItem[] {
  const lowerQuery = query.toLowerCase();
  return furnitureCatalog.filter(item =>
    item.name.toLowerCase().includes(lowerQuery) ||
    item.nameKo.includes(query) ||
    item.tags.some(tag => tag.includes(lowerQuery))
  );
}

// Get furniture by ID
export function getFurnitureById(id: string): FurnitureCatalogItem | undefined {
  return furnitureCatalog.find(item => item.id === id);
}

// Category display names
export const categoryNames: Record<FurnitureCategory, { en: string; ko: string }> = {
  seating: { en: 'Seating', ko: '의자/소파' },
  tables: { en: 'Tables', ko: '테이블' },
  storage: { en: 'Storage', ko: '수납' },
  beds: { en: 'Beds', ko: '침대' },
  lighting: { en: 'Lighting', ko: '조명' },
  decor: { en: 'Decor', ko: '데코' },
  appliances: { en: 'Appliances', ko: '가전' },
  bathroom: { en: 'Bathroom', ko: '욕실' },
  outdoor: { en: 'Outdoor', ko: '야외' },
};
