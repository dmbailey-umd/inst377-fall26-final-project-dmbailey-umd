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

const deadlockUrl = 'https://api.deadlock-api.com';

app.get('/', (req, res) => {
  res.sendFile('website_modules/home_page.html', { root: __dirname });
});

app.get('/api/heroes', async (req, res) => {
  console.log('Attempting to get hero data');

  const sevenDaysAgo = Math.floor(Date.now() / 1000) - 7 * 86400;

  const heroResponse = await fetch(deadlockUrl + '/v1/assets/heroes');
  const statsResponse = await fetch(
    deadlockUrl +
      '/v1/analytics/hero-stats?game_mode=normal&min_unix_timestamp=' +
      sevenDaysAgo
  );

  const allHeroes = await heroResponse.json();
  const stats = await statsResponse.json();

  const heroes = [];
  for (let i = 0; i < allHeroes.length; i++) {
    heroes.push({
      id: allHeroes[i].id,
      name: allHeroes[i].name,
      images: allHeroes[i].images,
    });
  }

  res.json({ heroes: heroes, stats: stats });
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

  const heroId = req.body.heroId;
  const heroName = req.body.heroName;
  const note = req.body.note;

  const { data, error } = await supabase
    .from('notes')
    .insert([
      {
        hero_id: heroId,
        hero_name: heroName,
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