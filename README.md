# AI Trip Planner

An AI-powered travel planning dashboard with real-time weather,
air quality data, and intelligent trip recommendations.

## Live Demo

https://ai-trip-planner-two-ashy.vercel.app

## Features

- Real-time weather data by city
- Air Quality Index with health advice
- Interactive map with city pin
- AI travel assistant powered by Google Gemini
- Weather-aware trip recommendations
- Secure backend proxy — API keys never exposed to browser

## Tech Stack

- HTML5, CSS3, Vanilla JavaScript
- OpenWeatherMap Weather API
- OpenWeatherMap Air Pollution API
- Google Gemini AI API
- Leaflet.js + OpenStreetMap
- Vercel Serverless Functions (backend proxy)
- GitHub Pages / Vercel (deployment)

## Architecture

Browser → Vercel Serverless Function → Gemini API
API keys are stored server-side only.

## Setup

1. Clone the repo
2. Get API keys from openweathermap.org and aistudio.google.com
3. Add GEMINI_API_KEY to Vercel environment variables
4. Deploy with: vercel --prod
