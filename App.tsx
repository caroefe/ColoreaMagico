import React, { useState } from 'react';
import { Palette, Download, Sparkles, AlertCircle, CheckCircle, Image as ImageIcon, Loader2 } from 'lucide-react';
import { GenerationState, GeneratedImage } from './types';
import { generateColoringPage, suggestThemes } from './services/gemini';
import { generatePDF } from './utils/pdfGenerator';
import ChatWidget from './components/ChatWidget';

function App() {
  const [childName, setChildName] = useState('');
  const [theme, setTheme] = useState('');
  
  const [state, setState] = useState<GenerationState>({
    isGenerating: false,
    progress: 0,
    currentStep: '',
    images: [],
    error: null,
  });

  const handleSuggestTheme = async () => {
    try {
      const themes = await suggestThemes();
      const randomTheme = themes[Math.floor(Math.random() * themes.length)];
      setTheme(randomTheme);
    } catch (e) {
      setTheme("Aventuras submarinas");
    }
  };

  const startGeneration = async () => {
    if (!childName || !theme) return;

    setState({
      isGenerating: true,
      progress: 5,
      currentStep: 'Iniciando motores creativos...',
      images: [],
      error: null,
    });

    try {
      const newImages: GeneratedImage[] = [];
      const totalPages = 5;

      // Generate 5 pages sequentially to avoid immediate rate limits and show progress
      for (let i = 0; i < totalPages; i++) {
        setState(prev => ({
          ...prev,
          progress: 10 + ((i / totalPages) * 80),
          currentStep: `Dibujando página ${i + 1} de ${totalPages}: ${theme}...`,
        }));

        // We pass the index to the prompt to ask for variations
        const imageUrl = await generateColoringPage(theme, i);
        
        newImages.push({
          id: `img-${i}`,
          url: imageUrl,
          prompt: theme
        });

        // Update images as they come in
        setState(prev => ({
          ...prev,
          images: [...newImages]
        }));
      }

      setState(prev => ({
        ...prev,
        isGenerating: false,
        progress: 100,
        currentStep: '¡Listo! Tu libro está preparado.',
        images: newImages
      }));

    } catch (error) {
      console.error(error);
      setState(prev => ({
        ...prev,
        isGenerating: false,
        error: "Hubo un error generando las imágenes. Por favor, intenta de nuevo o elige otro tema.",
      }));
    }
  };

  const handleDownload = () => {
    if (state.images.length === 0) return;
    generatePDF(childName, theme, state.images);
  };

  return (
    <div className="min-h-screen font-sans text-gray-700 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary p-2 rounded-lg text-white">
              <Palette size={24} />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
              Colorea<span className="text-primary">Mágico</span>
            </h1>
          </div>
          <div className="text-sm font-medium text-gray-500 hidden sm:block">
            Crea magia con IA
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        
        {/* Intro / Form Section */}
        <section className="bg-white rounded-3xl shadow-xl p-6 md:p-10 mb-8 border-b-4 border-gray-100">
          <div className="max-w-2xl mx-auto text-center mb-8">
            <h2 className="text-3xl font-bold mb-3 text-dark">¡Crea tu propio libro para colorear!</h2>
            <p className="text-gray-500">Introduce un nombre y un tema, y nuestra inteligencia artificial dibujará 5 páginas únicas para imprimir.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {/* Child Name Input */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-700 ml-1">Nombre del niño/a</label>
              <input
                type="text"
                value={childName}
                onChange={(e) => setChildName(e.target.value)}
                placeholder="Ej. Sofía, Mateo..."
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-700 bg-gray-800 text-white placeholder-gray-400 focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none text-lg"
              />
            </div>

            {/* Theme Input */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-700 ml-1">Tema del libro</label>
              <div className="relative">
                <input
                  type="text"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  placeholder="Ej. Dinosaurios espaciales"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-700 bg-gray-800 text-white placeholder-gray-400 focus:border-secondary focus:ring-4 focus:ring-secondary/10 transition-all outline-none text-lg pr-12"
                />
                <button 
                  onClick={handleSuggestTheme}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-secondary p-2"
                  title="Sugerir tema"
                >
                  <Sparkles size={20} />
                </button>
              </div>
            </div>
            
            {/* Image quality selector removed for better stability with Flash model */}
          </div>

          {/* Action Button */}
          <div className="mt-8 text-center">
            <button
              onClick={startGeneration}
              disabled={!childName || !theme || state.isGenerating}
              className={`
                px-8 py-4 rounded-full text-xl font-bold text-white shadow-lg transition-all transform hover:scale-105 active:scale-95
                ${!childName || !theme || state.isGenerating ? 'bg-gray-300 cursor-not-allowed' : 'bg-primary hover:bg-red-500'}
              `}
            >
              {state.isGenerating ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="animate-spin" /> Creando Magia...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Sparkles /> Generar Libro de Colorear
                </span>
              )}
            </button>
          </div>

          {/* Progress Bar */}
          {state.isGenerating && (
            <div className="max-w-2xl mx-auto mt-8 space-y-2">
              <div className="flex justify-between text-sm font-medium text-gray-600">
                <span>{state.currentStep}</span>
                <span>{Math.round(state.progress)}%</span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-secondary transition-all duration-500 ease-out"
                  style={{ width: `${state.progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Error Message */}
          {state.error && (
            <div className="max-w-2xl mx-auto mt-6 p-4 bg-red-50 text-red-600 rounded-xl flex items-center gap-3 border border-red-100">
              <AlertCircle size={24} />
              <p>{state.error}</p>
            </div>
          )}
        </section>

        {/* Results Section */}
        {state.images.length > 0 && (
          <section className="animate-fade-in">
             <div className="flex flex-col md:flex-row justify-between items-end mb-6 gap-4">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">Vista Previa</h3>
                  <p className="text-gray-500">Aquí están tus {state.images.length} páginas personalizadas.</p>
                </div>
                {!state.isGenerating && (
                  <button
                    onClick={handleDownload}
                    className="bg-secondary hover:bg-teal-500 text-white px-6 py-3 rounded-xl font-bold shadow-md flex items-center gap-2 transition-colors w-full md:w-auto justify-center"
                  >
                    <Download size={20} />
                    Descargar PDF
                  </button>
                )}
             </div>

             <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {state.images.map((img) => (
                  <div key={img.id} className="aspect-[3/4] bg-white rounded-xl shadow-sm border border-gray-200 p-2 overflow-hidden relative group">
                    <img 
                      src={img.url} 
                      alt={img.prompt} 
                      className="w-full h-full object-contain mix-blend-multiply"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors pointer-events-none" />
                  </div>
                ))}
                
                {/* Placeholders while generating */}
                {state.isGenerating && state.images.length < 5 && Array.from({ length: 5 - state.images.length }).map((_, i) => (
                  <div key={`placeholder-${i}`} className="aspect-[3/4] bg-gray-100 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 animate-pulse">
                     <ImageIcon size={32} />
                  </div>
                ))}
             </div>

             {/* Success Message */}
             {!state.isGenerating && (
                <div className="mt-8 text-center p-8 bg-green-50 rounded-2xl border border-green-100">
                  <div className="inline-flex bg-white p-3 rounded-full shadow-sm text-green-500 mb-4">
                    <CheckCircle size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-green-800 mb-2">¡Libro completado con éxito!</h3>
                  <p className="text-green-700 mb-4">Haz clic en "Descargar PDF" para obtener tu archivo listo para imprimir.</p>
                  <button
                    onClick={handleDownload}
                    className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-full font-bold shadow-lg transition-transform hover:scale-105"
                  >
                    Descargar Ahora
                  </button>
                </div>
             )}
          </section>
        )}
      </main>

      <ChatWidget />
      
      <footer className="bg-white border-t border-gray-100 mt-12 py-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-gray-400 text-sm">
          <p>© {new Date().getFullYear()} ColoreaMágico. Potenciado por Google Gemini.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;