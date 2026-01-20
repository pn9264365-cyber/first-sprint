# TileVision AI 🏠✨

TileVision AI is a modern React application that leverages Google's **Gemini 2.5 Flash Image** model to generate realistic interior design previews. Users can upload photos of their rooms and instantly visualize different flooring materials, wall tiles, and finishes without needing complex 3D modeling tools.

## 🚀 Features

- **Instant Visualization**: Upload a room photo and see results in seconds.
- **AI-Powered Transformations**: Uses `gemini-2.5-flash-image` for high-fidelity image editing while preserving room geometry, perspective, and lighting.
- **Style Presets**: One-click application of popular styles:
  - Carrara Marble
  - Oak Herringbone
  - Dark Slate
  - Rustic Terracotta
  - Checkerboard
  - Moroccan Geometric
- **Custom Prompts**: Natural language input to describe specific design ideas (e.g., *"polished concrete floor with a red rug"*).
- **Comparison View**: Seamless switching between original and generated images via the gallery interface.
- **Responsive Design**: Built with Tailwind CSS for a seamless experience on desktop and mobile.

## 🛠️ Tech Stack

- **Frontend Framework**: React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **AI Integration**: Google GenAI SDK (`@google/genai`)

## 🔧 Installation & Setup

### Prerequisites

- Node.js installed.
- A valid Google Cloud Project with the Gemini API enabled.

### Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/tilevision-ai.git
   cd tilevision-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   The application requires a valid Google Gemini API Key.
   Create a `.env` file in the root directory (or configure your environment accordingly):
   ```env
   API_KEY=your_google_genai_api_key_here
   ```

4. **Start the Application**
   ```bash
   npm start
   ```

## 📖 Usage Guide

1. **Upload**: Click the large upload area to select a JPG or PNG photo of a room (Living room, kitchen, bathroom, etc.).
2. **Select a Style**: Choose from the preset tiles on the left sidebar to automatically populate the prompt.
3. **Refine (Optional)**: Edit the text prompt to add specific details or override the preset (e.g., *"make the room brighter", "remove the rug"*).
4. **Generate**: Click the **Generate Preview** button.
5. **Preview**: View the result. You can toggle between the original and generated image using the thumbnails below the main view.
6. **Download**: Click the download icon on the generated image to save your new design.

## 🧠 AI Implementation Details

This project specifically utilizes the **Gemini 2.5 Flash Image** model for its speed and image editing capabilities.

- **Model ID**: `gemini-2.5-flash-image`
- **Method**: The app sends the base64-encoded user image along with a text prompt to the `generateContent` endpoint.
- **Prompt Engineering**: The app wraps user inputs with specific instructions to ensure structural consistency:
  > "Edit this image strictly following these instructions: [User Prompt]. Maintain the original perspective, lighting, and structural elements of the room exactly. High realism, 8k resolution."

## 📂 Project Structure

```text
/
├── components/
│   ├── Icons.tsx        # Lucide icon exports
│   └── TileSelector.tsx # Preset style selection component
├── services/
│   └── geminiService.ts # API interaction logic using @google/genai
├── App.tsx              # Main application controller and UI layout
├── index.tsx            # Application entry point
├── types.ts             # TypeScript definitions and interfaces
└── metadata.json        # Application metadata
```

## 📄 License

MIT License.
