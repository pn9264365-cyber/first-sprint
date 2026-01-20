import React, { useState, useRef, useEffect } from 'react';
import { fileToBase64, generateTilePreview } from './services/geminiService';
import { TileSelector } from './components/TileSelector';
import { AppState, TileStyle } from './types';
import { 
  Upload, 
  ImageIcon, 
  Wand2, 
  Download, 
  RefreshCw, 
  Trash2,
  Layers,
  AlertCircle
} from './components/Icons';

export default function App() {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [selectedStyleId, setSelectedStyleId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!file.type.startsWith('image/')) {
        setError('Please upload a valid image file (JPG, PNG).');
        return;
      }

      setAppState(AppState.UPLOADING);
      setError(null);
      
      try {
        const base64 = await fileToBase64(file);
        setOriginalImage(`data:${file.type};base64,${base64}`);
        setAppState(AppState.READY_TO_GENERATE);
        // Reset previous generation
        setGeneratedImage(null);
      } catch (err) {
        setError('Failed to process image. Please try again.');
        setAppState(AppState.IDLE);
      }
    }
  };

  const handleGenerate = async () => {
    if (!originalImage || !prompt) return;

    setAppState(AppState.GENERATING);
    setError(null);

    try {
      // Remove header from base64 string for the API call
      const base64Data = originalImage.split(',')[1];
      const mimeType = originalImage.split(';')[0].split(':')[1];

      const resultImage = await generateTilePreview(base64Data, prompt, mimeType);
      setGeneratedImage(resultImage);
      setAppState(AppState.COMPLETE);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate preview. The image might be too complex or the service is busy.");
      setAppState(AppState.READY_TO_GENERATE);
    }
  };

  const handleReset = () => {
    setOriginalImage(null);
    setGeneratedImage(null);
    setPrompt('');
    setSelectedStyleId(null);
    setAppState(AppState.IDLE);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleStyleSelect = (style: TileStyle) => {
    setSelectedStyleId(style.id);
    setPrompt(style.prompt);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center text-white">
              <Layers className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">TileVision <span className="text-accent">AI</span></h1>
          </div>
          {appState !== AppState.IDLE && (
             <button 
               onClick={handleReset}
               className="text-sm font-medium text-slate-500 hover:text-red-500 transition-colors flex items-center gap-1"
             >
               <Trash2 className="w-4 h-4" /> Reset
             </button>
          )}
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Error Notification */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {appState === AppState.IDLE ? (
          // Empty State / Upload Hero
          <div className="max-w-xl mx-auto mt-12 text-center">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Reimagine your space</h2>
            <p className="text-slate-600 mb-8 text-lg">
              Upload a photo of your room and see how different tiles, floorings, and finishes look instantly using AI.
            </p>
            
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 rounded-2xl bg-white p-12 cursor-pointer hover:border-accent hover:bg-blue-50 transition-all duration-300 group shadow-sm"
            >
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-100 transition-colors">
                <Upload className="w-8 h-8 text-slate-400 group-hover:text-accent" />
              </div>
              <p className="font-semibold text-slate-900">Click to upload photo</p>
              <p className="text-sm text-slate-500 mt-1">Supports JPG, PNG (Max 5MB)</p>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/png, image/jpeg, image/jpg"
              onChange={handleFileSelect}
            />
          </div>
        ) : (
          // Main Workspace
          <div className="grid lg:grid-cols-12 gap-8 h-full">
            
            {/* Left Sidebar: Controls */}
            <div className="lg:col-span-4 space-y-6 order-2 lg:order-1">
              
              <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                <TileSelector selectedId={selectedStyleId} onSelect={handleStyleSelect} />
                
                <div className="mt-6 pt-6 border-t border-slate-100">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Custom Prompt / Refinements
                  </label>
                  <textarea
                    value={prompt}
                    onChange={(e) => {
                      setPrompt(e.target.value);
                      setSelectedStyleId(null); // Clear preset selection if user edits manually
                    }}
                    placeholder="E.g., Change the floor to polished concrete and add a retro filter..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-accent focus:border-transparent outline-none resize-none h-24"
                  />
                  <p className="text-xs text-slate-400 mt-2">
                    Tip: Be descriptive. Mention materials, colors, and lighting.
                  </p>
                </div>

                <div className="mt-6">
                  <button
                    onClick={handleGenerate}
                    disabled={appState === AppState.GENERATING || !prompt}
                    className={`
                      w-full py-3 px-4 rounded-lg flex items-center justify-center gap-2 font-semibold text-white transition-all
                      ${appState === AppState.GENERATING || !prompt 
                        ? 'bg-slate-300 cursor-not-allowed' 
                        : 'bg-accent hover:bg-blue-600 shadow-md hover:shadow-lg'}
                    `}
                  >
                    {appState === AppState.GENERATING ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-5 h-5" />
                        Generate Preview
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Tips Card */}
              <div className="bg-blue-50 p-5 rounded-xl border border-blue-100">
                <h4 className="text-blue-900 font-semibold mb-2 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" />
                  Best Practices
                </h4>
                <ul className="text-sm text-blue-800 space-y-2 list-disc list-inside">
                  <li>Use a clear, well-lit photo.</li>
                  <li>Ensure the floor is visible.</li>
                  <li>Try "Add a vintage filter" for style changes.</li>
                  <li>You can ask to remove objects like "remove the rug".</li>
                </ul>
              </div>

            </div>

            {/* Right Side: Preview */}
            <div className="lg:col-span-8 order-1 lg:order-2 flex flex-col gap-4">
              <div className="relative bg-slate-900 rounded-2xl overflow-hidden shadow-xl min-h-[400px] lg:h-[600px] group">
                
                {generatedImage ? (
                  // Generated View
                  <div className="relative w-full h-full">
                    <img 
                      src={generatedImage} 
                      alt="Generated Preview" 
                      className="w-full h-full object-contain bg-black"
                    />
                    
                    {/* Toggle Button Overlay */}
                    <div className="absolute top-4 right-4 flex gap-2">
                      <a 
                        href={generatedImage} 
                        download="tile-preview.png"
                        className="bg-white/10 backdrop-blur-md hover:bg-white/20 text-white p-2 rounded-lg transition-colors"
                        title="Download Image"
                      >
                        <Download className="w-5 h-5" />
                      </a>
                    </div>

                    <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs font-medium border border-white/10">
                      Generated with Gemini 2.5
                    </div>
                  </div>
                ) : (
                  // Original / Loading View
                  <div className="w-full h-full relative">
                    {originalImage && (
                      <img 
                        src={originalImage} 
                        alt="Original" 
                        className={`w-full h-full object-contain bg-black transition-opacity duration-500 ${appState === AppState.GENERATING ? 'opacity-50' : 'opacity-100'}`}
                      />
                    )}
                    
                    {/* Loading Overlay */}
                    {appState === AppState.GENERATING && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-10">
                        <div className="w-16 h-16 border-4 border-white/20 border-t-accent rounded-full animate-spin mb-4"></div>
                        <p className="text-lg font-medium animate-pulse">Designing your room...</p>
                        <p className="text-sm text-slate-300 mt-2">This may take a few seconds</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Mini Gallery for switching between Original/Generated if both exist */}
              {generatedImage && (
                 <div className="flex gap-4 overflow-x-auto py-2">
                    <button 
                      onClick={() => setGeneratedImage(null)}
                      className="relative w-24 h-24 rounded-lg overflow-hidden border-2 border-slate-200 hover:border-accent transition-all shrink-0"
                    >
                      <img src={originalImage!} className="w-full h-full object-cover opacity-60 hover:opacity-100" />
                      <span className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[10px] text-center py-1">Original</span>
                    </button>
                    <button 
                      className="relative w-24 h-24 rounded-lg overflow-hidden border-2 border-accent ring-2 ring-accent/20 shrink-0"
                    >
                      <img src={generatedImage} className="w-full h-full object-cover" />
                      <span className="absolute bottom-0 left-0 right-0 bg-accent text-white text-[10px] text-center py-1">Result</span>
                    </button>
                 </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}