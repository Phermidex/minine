# **App Name**: CineLatino

## Core Features:

- TMDB Catalog Retrieval: Fetch movie and series catalog data from TMDB API.
- Sololatino.net Web Scraping: Scrape video URLs and associated data (title, image URLs, server URLs) from sololatino.net, handling JS-rendered content.
- Firestore Data Storage: Store scraped movie/series data in Firestore to speed up subsequent access.
- Intelligent Caching with AI Tool: Use a tool that incorporates LLM reasoning to smartly decide whether and when to use scraped data or request a fresh scraping based on content updates on sololatino.net and user preferences.
- Movie/Series Display: Display movies and series with associated video links, images, and titles.
- Video Player: Integrate a video player to play the video URLs obtained from scraping.
- Search and Filtering: Implement search and filtering functionalities to easily find movies and series.

## Style Guidelines:

- Primary color: Deep Blue (#1A237E), evoking a cinematic atmosphere.
- Background color: Dark Indigo (#283593), providing a contrasting backdrop for content. 
- Accent color: Light Purple (#9FA8DA), used for interactive elements and highlights to draw the user's eye.
- Body and headline font: 'Inter', a sans-serif typeface for clear and modern readability.
- Use minimalist icons for navigation and actions, maintaining a clean interface.
- Implement a card-based layout for displaying movie/series posters and information, promoting visual appeal and easy navigation.
- Use subtle transition animations for a smooth user experience when navigating between pages or displaying content.