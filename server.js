/* Pixel Learning Lab CMS */
const express = require('express');
const path = require('path');
const fs = require('fs');
const session = require('express-session');

const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'change-me';
const SESSION_SECRET = process.env.SESSION_SECRET || 'dev';
const CONTENT_PATH = path.join(__dirname, 'content', 'content.json');

function loadContent(){ try { return JSON.parse(fs.readFileSync(CONTENT_PATH,'utf8')); } catch(e){ return {}; } }
function saveContent(obj){ fs.writeFileSync(CONTENT_PATH, JSON.stringify(obj,null,2), 'utf8'); }
let content = loadContent();

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({extended:true, limit:'2mb'}));
app.use('/assets', express.static(path.join(__dirname, 'public', 'assets')));

app.use(session({ secret: SESSION_SECRET, resave:false, saveUninitialized:false, cookie:{ httpOnly:true, sameSite:'lax' } }));
app.use((req,res,next)=>{ res.locals.content = content; next(); });

// Public pages
app.get('/', (req,res)=> res.render('index'));
app.get('/about', (req,res)=> res.render('about'));
app.get('/programs', (req,res)=> res.render('programs'));
app.get('/how-it-works', (req,res)=> res.render('how'));
app.get('/tutors', (req,res)=> res.render('tutors'));
app.get('/blog', (req,res)=> res.render('blog'));
app.get('/faq', (req,res)=> res.render('faq'));

// Read-only API
app.get('/api/content', (req,res)=> res.json(content));

// Auth helpers
function isAuthed(req){ return req.session && req.session.authed; }
function requireAuth(req,res,next){ if(!isAuthed(req)) return res.redirect('/admin/login'); next(); }

// Admin routes
app.get('/admin/login', (req,res)=> res.render('admin-login', { error:null }));
app.post('/admin/login', (req,res)=>{
  const { password } = req.body || {};
  if(password && password === ADMIN_PASSWORD){ req.session.authed = true; return res.redirect('/admin'); }
  return res.status(401).render('admin-login', { error: 'Invalid password' });
});
app.get('/admin/logout', (req,res)=> req.session.destroy(()=> res.redirect('/admin/login')));

app.get('/admin', requireAuth, (req,res)=> res.render('admin-dashboard', { flash:null, title:'Dashboard' }));

app.get('/admin/homepage', requireAuth, (req,res)=> res.render('admin-homepage', { flash:null, title:'Homepage' }));
app.post('/admin/homepage/hero', requireAuth, (req,res)=>{
  const { title, subtitle, cta_primary, cta_secondary } = req.body;
  content.homepage = content.homepage || {};
  content.homepage.hero = { title, subtitle, cta_primary, cta_secondary };
  saveContent(content);
  res.render('admin-homepage', { flash:'Hero updated.', title:'Homepage' });
});
app.post('/admin/homepage/bullets', requireAuth, (req,res)=>{
  const bullets = (req.body.bullets||'').split('\n').map(s=>s.trim()).filter(Boolean);
  content.homepage = content.homepage || {};
  content.homepage.bullets = bullets;
  saveContent(content);
  res.render('admin-homepage', { flash:'Bullets updated.', title:'Homepage' });
});
app.post('/admin/homepage/testimonials', requireAuth, (req,res)=>{
  try{
    const items = JSON.parse(req.body.testimonials||'[]');
    content.homepage = content.homepage || {};
    content.homepage.testimonials = items;
    saveContent(content);
    res.render('admin-homepage', { flash:'Testimonials updated.', title:'Homepage' });
  }catch(e){
    res.status(400).render('admin-homepage', { flash:'Invalid JSON for testimonials.', title:'Homepage' });
  }
});

app.get('/admin/faq', requireAuth, (req,res)=> res.render('admin-faq', { flash:null, title:'FAQ' }));
app.post('/admin/faq', requireAuth, (req,res)=>{
  try{
    const items = JSON.parse(req.body.items||'[]');
    content.faq = content.faq || {};
    content.faq.items = items;
    saveContent(content);
    res.render('admin-faq', { flash:'FAQ updated.', title:'FAQ' });
  }catch(e){
    res.status(400).render('admin-faq', { flash:'Invalid JSON.', title:'FAQ' });
  }
});

app.get('/admin/content', requireAuth, (req,res)=> res.render('admin-content', { flash:null, error:null, title:'Content JSON' }));
app.post('/admin/content', requireAuth, (req,res)=>{
  try{
    const obj = JSON.parse(req.body.json||'{}');
    content = obj;
    saveContent(content);
    res.render('admin-content', { flash:'Content saved.', error:null, title:'Content JSON' });
  }catch(e){
    res.status(400).render('admin-content', { flash:null, error:'Invalid JSON: '+e.message, title:'Content JSON' });
  }
});

app.use((req,res)=> res.status(404).send('Not found'));
app.listen(PORT, ()=>{
  console.log(`✅ CMS running on http://localhost:${PORT}`);
  console.log(`Admin: http://localhost:${PORT}/admin  (set ADMIN_PASSWORD & SESSION_SECRET)`);
});
