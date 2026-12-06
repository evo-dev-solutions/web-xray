export const EXAMPLES: Array<{ en: string; fr: string; html: string }> = [
  {
    en: 'Clean article',
    fr: 'Article propre',
    html: `<!doctype html><html lang="en"><head><title>Clean</title><link rel="stylesheet" href="s.css"><script defer src="a.js"></script></head>
<body><h1>How a page loads</h1><h2>Parsing</h2><p>The browser reads the HTML.</p><img src="p.png" alt="A timeline of requests">
<form><label>Email <input type="email"></label></form><a href="/more">Read the full guide</a></body></html>`,
  },
  {
    en: 'Problems to fix',
    fr: 'Problèmes à corriger',
    html: `<!doctype html><html><head><title>Messy</title><script src="jquery.js"></script><script src="app.js"></script></head>
<body><h3>Welcome</h3><div><div><div><div><p>Text</p><img src="logo.png"><img src="hero.jpg"></div></div></div></div>
<form><input type="text" name="q"><input type="submit" value="Go"></form><a href="/a"></a><a href="/b"></a></body></html>`,
  },
];
