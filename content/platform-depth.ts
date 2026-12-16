import selected from './platform-depth.json';

export type PublishedText = {
  text: string;
  source: string;
  index: number;
  start?: number;
  end?: number;
};
export type PublishedFeature = { title: PublishedText; description: PublishedText };
export type PublishedWorkflow = {
  trigger: PublishedText;
  action: PublishedText;
  channel: PublishedText;
  timing: PublishedText;
};
export type PublishedModule = PublishedFeature & {
  id: string;
  sourceUrl: string;
  features: PublishedFeature[];
  items: PublishedText[];
  workflow: PublishedWorkflow[];
};
export type PublishedAgent = {
  id: string;
  title: string;
  sourceUrl: string;
  capabilities: PublishedFeature[];
  workflow: PublishedFeature[];
  related: { title: PublishedText; href: string }[];
};
export const platformDepth = selected as {
  overview: { title: PublishedText; paragraphs: PublishedText[]; sourceUrl: string };
  architecture: {
    title: PublishedText;
    description: PublishedText;
    sharedData: PublishedText;
    sourceUrl: string;
    modules: PublishedModule[];
  };
  audiences: { title: PublishedText; description: PublishedText; cards: PublishedFeature[] };
  communications: {
    title: PublishedText;
    description: PublishedText;
    sourceUrl: string;
    channels: PublishedText[];
  };
  integrations: {
    title: PublishedText;
    sourceUrl: string;
    steps: PublishedFeature[];
    directoryTitle: PublishedText;
    directory: { title: PublishedText; items: PublishedText[] }[];
  };
  agents: PublishedAgent[];
  security: {
    sourceUrl: string;
    features: PublishedFeature[];
    controls: PublishedText[];
    baaTitle: PublishedText;
    baa: PublishedText[];
  };
};
