const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv');

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + '/website_modules'));

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

const deadlock_url = 'https://api.deadlock-api.com';

app.get('/', (req, res) => {
  res.sendFile('website_modules/home_page.html', { root: __dirname });
});

app.get('/api/heroes', async (req, res) => {
  console.log('Attempting to get hero data');

  const seven_days_ago = Math.floor(Date.now() / 1000) - 7 * 86400;

  const hero_response = await fetch(deadlock_url + '/v1/assets/heroes');
  const stats_response = await fetch(
    deadlock_url +
      '/v1/analytics/hero-stats?game_mode=normal&min_unix_timestamp=' +
      seven_days_ago
  );

  const all_heroes = await hero_response.json();
  const all_stats = await stats_response.json();

  const heroes = [];
  for (let i = 0; i < all_heroes.length; i++) {
    heroes.push({
      id: all_heroes[i].id,
      name: all_heroes[i].name,
      images: all_heroes[i].images,
    });
  }

  res.json({ heroes: heroes, stats: all_stats });
});

app.get('/api/notes', async (req, res) => {
  console.log('Attempting to get all Notes');

  const { data, error } = await supabase
    .from('notes')
    .select()
    .order('created_at', { ascending: false });

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to retrieve your data',
    });
  } else {
    console.log(`Recieved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.post('/api/notes', async (req, res) => {
  console.log('Attempting to add Note');
  console.log(`Request: ${JSON.stringify(req.body)}`);

  const hero_id = req.body.heroId;
  const hero_name = req.body.heroName;
  const note = req.body.note;

  const { data, error } = await supabase
    .from('notes')
    .insert([
      {
        hero_id: hero_id,
        hero_name: hero_name,
        note: note,
      },
    ])
    .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to save your data',
    });
  } else {
    console.log(`Saved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.listen(port, () => {
  console.log(`App is available on port: ${port}`);
});