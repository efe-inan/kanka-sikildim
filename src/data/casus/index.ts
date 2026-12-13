import gunlukMekanlar from './gunluk-mekanlar.json';
import geceEglence from './gece-eglence.json';
import tatilSeyahat from './tatil-seyahat.json';
import garipUtancDurumlar from './garip-utanc-durumlar.json';
import iliskiAnlari from './iliski-anlari.json';
import tuhafMeslekler from './tuhaf-meslekler.json';
import nsfw from './nsfw.json';
import { collectCategoryItems } from '../collectCategoryItems';

interface RawLocation {
  id: string;
  location: string;
}

export interface CasusItem extends RawLocation {
  categoryId: string;
  categoryName: string;
}

const DATA_BY_CATEGORY: Record<string, RawLocation[]> = {
  'gunluk-mekanlar': gunlukMekanlar,
  'gece-eglence': geceEglence,
  'tatil-seyahat': tatilSeyahat,
  'garip-utanc-durumlar': garipUtancDurumlar,
  'iliski-anlari': iliskiAnlari,
  'tuhaf-meslekler': tuhafMeslekler,
  nsfw,
};

export function getCasusItems(categoryIds: string[]): CasusItem[] {
  return collectCategoryItems('casus', DATA_BY_CATEGORY, categoryIds);
}
