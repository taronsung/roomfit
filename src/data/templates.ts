import { ApartmentTemplate, Room, RoomType, Vector2D, Wall } from '@/types';
import { generateId } from '@/lib/utils';

function createWall(start: Vector2D, end: Vector2D, height: number = 2.4): Wall {
  return {
    id: generateId(),
    start,
    end,
    height,
    thickness: 0.15,
    openings: [],
    materialId: 'default-wall',
  };
}

function createRoom(
  name: string,
  type: RoomType,
  polygon: Vector2D[],
  ceilingHeight: number = 2.4
): Room {
  const walls: Wall[] = [];
  for (let i = 0; i < polygon.length; i++) {
    const start = polygon[i];
    const end = polygon[(i + 1) % polygon.length];
    walls.push(createWall(start, end, ceilingHeight));
  }

  return {
    id: generateId(),
    name,
    type,
    polygon,
    walls,
    ceilingHeight,
    floorMaterialId: 'default-floor',
    ceilingMaterialId: 'default-ceiling',
  };
}

export const apartmentTemplates: ApartmentTemplate[] = [
  {
    id: 'template-24pyeong',
    name: '24 Pyeong Apartment',
    nameKo: '24평형 아파트',
    pyeong: 24,
    thumbnail: '/templates/24pyeong.png',
    description: '2 bedroom apartment with living room, kitchen, and bathroom',
    rooms: [
      createRoom('Living Room', 'living_room', [
        { x: 0, y: 0 },
        { x: 5, y: 0 },
        { x: 5, y: 4 },
        { x: 0, y: 4 },
      ], 2.4),
      createRoom('Master Bedroom', 'bedroom', [
        { x: 5.2, y: 0 },
        { x: 8.5, y: 0 },
        { x: 8.5, y: 3.5 },
        { x: 5.2, y: 3.5 },
      ], 2.4),
      createRoom('Second Bedroom', 'bedroom', [
        { x: 5.2, y: 3.7 },
        { x: 8.5, y: 3.7 },
        { x: 8.5, y: 6.5 },
        { x: 5.2, y: 6.5 },
      ], 2.4),
      createRoom('Kitchen', 'kitchen', [
        { x: 0, y: 4.2 },
        { x: 3, y: 4.2 },
        { x: 3, y: 6.5 },
        { x: 0, y: 6.5 },
      ], 2.4),
      createRoom('Bathroom', 'bathroom', [
        { x: 3.2, y: 4.2 },
        { x: 5, y: 4.2 },
        { x: 5, y: 6.5 },
        { x: 3.2, y: 6.5 },
      ], 2.4),
    ],
  },
  {
    id: 'template-34pyeong',
    name: '34 Pyeong National Standard',
    nameKo: '34평 국민평형',
    pyeong: 34,
    thumbnail: '/templates/34pyeong.png',
    description: 'Popular 3 bedroom apartment layout in Korea',
    rooms: [
      createRoom('Living Room', 'living_room', [
        { x: 0, y: 0 },
        { x: 6, y: 0 },
        { x: 6, y: 5 },
        { x: 0, y: 5 },
      ], 2.5),
      createRoom('Master Bedroom', 'bedroom', [
        { x: 6.2, y: 0 },
        { x: 10, y: 0 },
        { x: 10, y: 4 },
        { x: 6.2, y: 4 },
      ], 2.5),
      createRoom('Second Bedroom', 'bedroom', [
        { x: 6.2, y: 4.2 },
        { x: 10, y: 4.2 },
        { x: 10, y: 7.5 },
        { x: 6.2, y: 7.5 },
      ], 2.5),
      createRoom('Third Bedroom', 'bedroom', [
        { x: 0, y: 5.2 },
        { x: 3.5, y: 5.2 },
        { x: 3.5, y: 8 },
        { x: 0, y: 8 },
      ], 2.5),
      createRoom('Kitchen', 'kitchen', [
        { x: 3.7, y: 5.2 },
        { x: 6, y: 5.2 },
        { x: 6, y: 8 },
        { x: 3.7, y: 8 },
      ], 2.5),
      createRoom('Bathroom 1', 'bathroom', [
        { x: 0, y: 8.2 },
        { x: 2, y: 8.2 },
        { x: 2, y: 10 },
        { x: 0, y: 10 },
      ], 2.5),
      createRoom('Bathroom 2', 'bathroom', [
        { x: 2.2, y: 8.2 },
        { x: 4, y: 8.2 },
        { x: 4, y: 10 },
        { x: 2.2, y: 10 },
      ], 2.5),
      createRoom('Balcony', 'balcony', [
        { x: -1.5, y: 0 },
        { x: 0, y: 0 },
        { x: 0, y: 5 },
        { x: -1.5, y: 5 },
      ], 2.3),
    ],
  },
  {
    id: 'template-empty-small',
    name: 'Empty Small Room',
    nameKo: '빈 방 (소형)',
    pyeong: 6,
    thumbnail: '/templates/empty-small.png',
    description: 'Empty 4x5m room for custom layout',
    rooms: [
      createRoom('Room', 'other', [
        { x: 0, y: 0 },
        { x: 4, y: 0 },
        { x: 4, y: 5 },
        { x: 0, y: 5 },
      ], 2.4),
    ],
  },
  {
    id: 'template-empty-medium',
    name: 'Empty Medium Room',
    nameKo: '빈 방 (중형)',
    pyeong: 12,
    thumbnail: '/templates/empty-medium.png',
    description: 'Empty 6x7m room for custom layout',
    rooms: [
      createRoom('Room', 'other', [
        { x: 0, y: 0 },
        { x: 6, y: 0 },
        { x: 6, y: 7 },
        { x: 0, y: 7 },
      ], 2.5),
    ],
  },
  {
    id: 'template-empty-large',
    name: 'Empty Large Room',
    nameKo: '빈 방 (대형)',
    pyeong: 20,
    thumbnail: '/templates/empty-large.png',
    description: 'Empty 8x9m room for custom layout',
    rooms: [
      createRoom('Room', 'other', [
        { x: 0, y: 0 },
        { x: 8, y: 0 },
        { x: 8, y: 9 },
        { x: 0, y: 9 },
      ], 2.6),
    ],
  },
  {
    id: 'template-studio',
    name: 'Studio Apartment',
    nameKo: '원룸',
    pyeong: 10,
    thumbnail: '/templates/studio.png',
    description: 'Open plan studio with bathroom',
    rooms: [
      createRoom('Main Space', 'living_room', [
        { x: 0, y: 0 },
        { x: 5, y: 0 },
        { x: 5, y: 6 },
        { x: 0, y: 6 },
      ], 2.4),
      createRoom('Bathroom', 'bathroom', [
        { x: 5.2, y: 0 },
        { x: 7, y: 0 },
        { x: 7, y: 2.5 },
        { x: 5.2, y: 2.5 },
      ], 2.4),
    ],
  },
];

export function getTemplateById(id: string): ApartmentTemplate | undefined {
  return apartmentTemplates.find(t => t.id === id);
}

export function getTemplatesByPyeongRange(min: number, max: number): ApartmentTemplate[] {
  return apartmentTemplates.filter(t => t.pyeong >= min && t.pyeong <= max);
}
