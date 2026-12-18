## 1st-Half of README

1. Deadlock Tier List
2. Website that ranks heroes from the game "Deadlock" by Valve, into tiers based on their win-rates. Overall, the "List" page provides this functionality by displaying the heroes with the highest win-rates using sliders and charts, as well as a table with all of the heroes and their statistics. Additionally, users are able to store and save notes on the website about anything related to Deadlock, including heroes that they like or dislike, and their wins and losses with those heroes. Information about the Heroes are pulled from the external Deadlock API, and the notes are stored and saved using a Supabase database.
3. Website is suitable for desktop browers.

## 2nd-Half of README

### Installation:

1. Install Git library
2. Install Node library
3. Clone the repository
4. Create an ".env" file with the following fields...

- SUPABASE_URL = [YOUR URL]
- SUPABASE_KEY = [YOUR KEY]

5. Create a table in Supabase with the following fields...

- "id": (int8)
- "hero_id": (int4)
- "hero_name": (text)
- "note": (text)

### Deployment:

1. Push the repository to GitHub
2. Import the repository on Vercel
3. Create two environment variables with the following fields...

- SUPABASE_URL = [YOUR URL]
- SUPABASE_KEY = [YOUR KEY]

4. Type the following on the terminal...

- "node index.js"

5. Type the following in the searchbar...

- "http://localhost:3000"

### Dependencies:

- Node.js
- Chart.js
- Splider.js
- Supabase
- Vercel

### API:

- "GET/api/heroes": Gets information from the Deadlock API.
- "GET/api/notes": Gets saved notes from the Supabase database.
- "POST/api/notes": Saves new notes to the Supabase database.

### Bugs:

- Notes are shared by all users, there isn't sign-in functionality.
- Notes aren't verified at all, susceptible to SQL/HTML injections.

https://inst377-fall26-final-project-dmbail-sage.vercel.app/