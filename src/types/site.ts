export type SceneFormation = 'core' | 'layers' | 'network';

export type SectionId = 'hero' | 'about' | 'services' | 'why-us' | 'process' | 'contact';

export interface SceneControlState {
  enabled3D: boolean;
  exploreMode: boolean;
  formation: SceneFormation;
  explode: number; // 0 to 1
  wireframe: boolean;
  activeSection: SectionId;
}

export interface ServiceItem {
  index: string;
  title: string;
  items: string[];
  note?: string;
}

export interface ReasonItem {
  index: string;
  title: string;
  description: string;
}

export interface ProcessStage {
  number: string;
  title: string;
  description: string;
}
