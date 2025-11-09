# Find My Vibe

A demo app that uses OpenAI to analyze your vibe and suggests matching locations displayed on an interactive map.

## Features

- 🤖 AI-powered vibe analysis using OpenAI GPT-4
- 🗺️ Interactive map visualization using Mapbox
- 🎨 Modern UI built with Material UI
- ⚡ Built with Next.js 14 and TypeScript

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))
- Mapbox access token ([Get one here](https://account.mapbox.com/access-tokens/))

### Installation

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Create a `.env.local` file in the root directory and add your API keys:

```bash
# Create the file
touch .env.local
```

Then add the following to `.env.local`:

```env
OPENAI_API_KEY=your_openai_api_key_here
NEXT_PUBLIC_MAPBOX_TOKEN=your_mapbox_token_here
```

**Important:** Replace the placeholder values with your actual API keys. The `.env.local` file is already in `.gitignore` and will not be committed to the repository.

### Running the App

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```bash
npm run build
npm start
```

## How It Works

1. Enter a description of the vibe you're looking for (e.g., "cozy coffee shop for studying", "energetic nightlife", "peaceful nature spot")
2. Optionally specify a location (e.g., "Austin, TX" or "San Francisco, CA") for personalized results
3. The app sends your input to OpenAI, which analyzes it and suggests matching locations
4. Locations are displayed as cards and plotted on an interactive map
5. Click on map markers to see location details

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Material UI** - Component library
- **OpenAI API** - AI-powered vibe analysis
- **Mapbox** - Interactive maps
- **react-map-gl** - React wrapper for Mapbox GL JS

## License

MIT
