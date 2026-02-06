import { useMemo, useState } from 'react';
import { generateGeminiImage } from '../lib/gemini';
import { CanvasArea } from './CanvasArea';
import { LeftSidebar } from './LeftSidebar';
import { RightPanel } from './RightPanel';
import { TopBar } from './TopBar';
import type { GeneratedImage } from './types';

// Design doc: docs/PRODUCT_CONCEPT.md
// Related modules: TopBar, LeftSidebar, CanvasArea, RightPanel.
export function EditorShell() {
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('gemini-2.0-flash-preview-image-generation');
  const [prompt, setPrompt] = useState('cinematic city skyline at dusk');
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [selectedImageId, setSelectedImageId] = useState<string>();
  const [imageStatus, setImageStatus] = useState('AI-generated images appear in library');
  const [isGenerating, setIsGenerating] = useState(false);

  const selectedImage = useMemo(
    () => images.find((image) => image.id === selectedImageId),
    [images, selectedImageId]
  );

  const handleGenerate = async () => {
    if (!apiKey || !prompt || !model) {
      setImageStatus('API Key, model, prompt are required.');
      return;
    }

    setIsGenerating(true);
    setImageStatus('Generating image...');

    try {
      const result = await generateGeminiImage({ apiKey, model, prompt });
      const nextImage: GeneratedImage = {
        id: crypto.randomUUID(),
        prompt,
        mimeType: result.mimeType,
        base64: result.base64
      };
      setImages((current) => [nextImage, ...current]);
      setSelectedImageId(nextImage.id);
      setImageStatus('Image generated successfully.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Generation failed';
      setImageStatus(message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <>
      <div className="app">
        <TopBar />
        <LeftSidebar />
        <CanvasArea selectedImage={selectedImage} />
        <RightPanel
          apiKey={apiKey}
          model={model}
          prompt={prompt}
          imageStatus={imageStatus}
          isGenerating={isGenerating}
          images={images}
          selectedImageId={selectedImageId}
          onApiKeyChange={setApiKey}
          onModelChange={setModel}
          onPromptChange={setPrompt}
          onGenerate={handleGenerate}
          onSelectImage={setSelectedImageId}
        />
      </div>
      <div id="engine-status" hidden />
    </>
  );
}
