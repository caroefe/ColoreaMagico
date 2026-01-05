export interface GeneratedImage {
  id: string;
  url: string; // Base64 data URL
  prompt: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface GenerationState {
  isGenerating: boolean;
  progress: number; // 0 to 100
  currentStep: string;
  images: GeneratedImage[];
  error: string | null;
}