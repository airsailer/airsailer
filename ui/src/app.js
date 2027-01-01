app.areas = [ 'sidebar', 'content' ];

app.layout.dash = {
  component: 'layouts/Dash',
  areas: [ 'sidebar', 'content' ]
};

// Public auth routes (no dashboard layout; /login is statically pre-rendered via SSG).
app.route[ '/login' ] = {
  content: 'Login',
  middleware: [ 'guest' ],
  ssg: true
};

app.route[ '/totp' ] = {
  content: 'Totp',
  ssg: false
};

app.route[ '/' ] = { redirect: '/servers' };

// Authenticated dashboard routes — Sidebar stays permanently mounted across navigations.
app.group[ 'group:dash' ] = {
  '/servers': { layout: 'dash', sidebar: 'Sidebar', content: 'views/ServersView', middleware: [ 'auth' ] },
  '/dns, /dns/:id': { layout: 'dash', sidebar: 'Sidebar', content: 'views/DnsView', middleware: [ 'auth' ] },
  '/apps': { layout: 'dash', sidebar: 'Sidebar', content: 'views/AppsView', middleware: [ 'auth' ] },
  '/databases, /cache, /storage': { layout: 'dash', sidebar: 'Sidebar', content: 'views/ServicesView', middleware: [ 'auth' ] },
  '/certificates': { layout: 'dash', sidebar: 'Sidebar', content: 'views/CertsView', middleware: [ 'auth' ] },
  '/support, /support/:id': { layout: 'dash', sidebar: 'Sidebar', content: 'views/SupportView', middleware: [ 'auth' ] },
  '/orgs, /orgs/:id': { layout: 'dash', sidebar: 'Sidebar', content: 'views/OrgsView', middleware: [ 'auth' ] },
  '/profile': { layout: 'dash', sidebar: 'Sidebar', content: 'views/ProfileView', middleware: [ 'auth' ] }
};

// Admin-only routes — gated by auth + admin middlewares before admin chunks load.
app.route[ '/nodes' ] = { layout: 'dash', sidebar: 'Sidebar', content: 'views/NodesView', middleware: [ 'auth', 'admin' ] };

app.group[ '/admin' ] = {
  '/templates': { layout: 'dash', sidebar: 'Sidebar', content: 'views/TemplatesView', middleware: [ 'auth', 'admin' ] },
  '/plans': { layout: 'dash', sidebar: 'Sidebar', content: 'views/PlansView', middleware: [ 'auth', 'admin' ] },
  '/dns': { layout: 'dash', sidebar: 'Sidebar', content: 'views/AdminDnsView', middleware: [ 'auth', 'admin' ] },
  '/ops, /ips, /backups, /email, /support': { layout: 'dash', sidebar: 'Sidebar', content: 'views/AdminOpsView', middleware: [ 'auth', 'admin' ] },
  '/tether': { layout: 'dash', sidebar: 'Sidebar', content: 'views/TetherView', middleware: [ 'auth', 'admin' ] },
  '/users': { layout: 'dash', sidebar: 'Sidebar', content: 'views/UsersView', middleware: [ 'auth', 'admin' ] },
  '/roles': { layout: 'dash', sidebar: 'Sidebar', content: 'views/RolesView', middleware: [ 'auth', 'admin' ] },
  '/audit': { layout: 'dash', sidebar: 'Sidebar', content: 'views/AuditView', middleware: [ 'auth', 'admin' ] }
};

app.route[ '/*' ] = { redirect: '/servers' };
