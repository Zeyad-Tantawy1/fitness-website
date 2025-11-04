const express = require('express');
const path = require('path');

const app = express();

// Set view engine to EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));
app.use('/css', express.static(path.join(__dirname, 'public/css')));
app.use('/js', express.static(path.join(__dirname, 'public/js')));
app.use('/images', express.static(path.join(__dirname, 'public/images')));

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (req, res) => {
  res.render('index', { title: 'Hussein Fit | Transform Your Body & Mind' });
});

app.get('/login', (req, res) => {
  res.render('login', { title: 'Login - Hussein Fit' });
});

app.get('/register', (req, res) => {
  res.render('register', { title: 'Register - Hussein Fit' });
});

app.get('/dashboard', (req, res) => {
  res.render('dashboard', { title: 'Dashboard - Hussein Fit' });
});

app.get('/plans', (req, res) => {
  res.render('plans', { title: 'Plans - Hussein Fit' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Frontend server running on port ${PORT}`);
});
