import beta from './live/beta-current-source.json';
import data from './essential-pages.json';
export type SourceText = {
  text: string;
  source: string;
  index?: number;
  variant?: number;
  after?: number;
  start?: number;
  tag?: string;
};
export type EssentialCard = {
  title: SourceText;
  description?: SourceText | null;
  items: SourceText[];
  features?: { title: SourceText; description: SourceText }[];
  href?: string;
};
export type EssentialSection = {
  id: string;
  heading?: SourceText | null;
  description?: SourceText | null;
  cards?: EssentialCard[];
  items?: SourceText[];
  blocks?: (SourceText & { tag: string })[];
  collapsible?: boolean;
  detailLabel?: string;
  detail?: SourceText[];
  quotes?: { quote: SourceText; attribution: SourceText[] }[];
};
export type EssentialPage = {
  path: string;
  kind: 'platform' | 'agents' | 'integrations' | 'live' | 'demo' | 'publication';
  title: string;
  description: string;
  eyebrow: string;
  source: string;
  sourceUrl: string;
  titleIndex: number;
  descriptionIndex: number;
  image: 'signal';
  flow?: { title: SourceText; description: SourceText }[];
  sections: EssentialSection[];
  reportUrl?: string | null;
};
export const essentialPages = data as EssentialPage[];

export const productionCopyright = beta.blocks[beta.copyrightIndex].text;
