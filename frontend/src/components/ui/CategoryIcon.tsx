import React from 'react';
import {
  BookOpen,
  Ruler,
  Cpu,
  Calculator,
  Armchair,
  Zap,
  Laptop,
  Bike,
  Shirt,
  HeartHandshake,
  MoreHorizontal,
  Folder,
} from 'lucide-react';

import { CategoryIconProps } from '@/types';

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  iconKey,
  className = 'w-4 h-4',
}) => {
  switch (String(iconKey || '')) {
    case 'book-open':
    case 'books':
    case 'cat-books':
      return <BookOpen className={className} />;
    case 'ruler':
    case 'arch':
    case 'cat-arch':
    case 'cat-drawing':
      return <Ruler className={className} />;
    case 'cpu':
    case 'lab':
    case 'cat-lab':
      return <Cpu className={className} />;
    case 'laptop':
    case 'cat-electronics':
      return <Laptop className={className} />;
    case 'calculator':
    case 'casio':
    case 'cat-casio':
      return <Calculator className={className} />;
    case 'armchair':
    case 'dorm':
    case 'cat-dorm':
      return <Armchair className={className} />;
    case 'zap':
    case 'urgent':
    case 'cat-urgent':
      return <Zap className={className} />;
    case 'bike':
    case 'cat-vehicle':
      return <Bike className={className} />;
    case 'shirt':
    case 'cat-fashion':
      return <Shirt className={className} />;
    case 'heart-handshake':
    case 'cat-eco-free':
      return <HeartHandshake className={className} />;
    case 'more-horizontal':
    case 'cat-other':
      return <MoreHorizontal className={className} />;
    default:
      return <Folder className={className} />;
  }
};
