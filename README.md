# Snapbite

## Deploy
1. Make an OpenRouter account and API key. Add a little credit and set a spending limit on the key.
2. Put this folder in a GitHub repo, then import it at vercel.com (Framework preset: Other). Or run `npx vercel` in this folder.
3. In Vercel > Settings > Environment Variables add:
   - `OPENROUTER_API_KEY`: your key
   - `APP_CODE`: a long password you make up (the app asks for it once)
   - `MODEL` (optional): any OpenRouter model that accepts images
4. Redeploy.

## Put it on your phone
Open the site, then Safari: Share > Add to Home Screen. Chrome: menu > Add to Home screen / Install.

Never commit your API key.
