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
  content: 'Totp'
};

app.route[ '/' ] = { redirect: '/servers' };

// Authenticated dashboard routes — Sidebar stays permanently mounted across navigations.
app.group[ 'group:dash' ] = {
  '/servers': { layout: 'dash', sidebar: 'Sidebar', content: 'views/ServersView', middleware: [ 'auth' ] },
  '/dns': { layout: 'dash', sidebar: 'Sidebar', content: 'views/DnsView', middleware: [ 'auth' ] },
  '/apps': { layout: 'dash', sidebar: 'Sidebar', content: 'views/AppsView', middleware: [ 'auth' ] },
  '/databases': { layout: 'dash', sidebar: 'Sidebar', content: 'views/ServicesView', middleware: [ 'auth' ] },
  '/cache': { layout: 'dash', sidebar: 'Sidebar', content: 'views/ServicesView', middleware: [ 'auth' ] },
  '/storage': { layout: 'dash', sidebar: 'Sidebar', content: 'views/ServicesView', middleware: [ 'auth' ] },
  '/certificates': { layout: 'dash', sidebar: 'Sidebar', content: 'views/CertsView', middleware: [ 'auth' ] },
  '/support': { layout: 'dash', sidebar: 'Sidebar', content: 'views/SupportView', middleware: [ 'auth' ] },
  '/orgs': { layout: 'dash', sidebar: 'Sidebar', content: 'views/OrgsView', middleware: [ 'auth' ] },
  '/profile': { layout: 'dash', sidebar: 'Sidebar', content: 'views/ProfileView', middleware: [ 'auth' ] }
};

// Admin-only routes — gated by auth + admin middlewares before admin chunks load.
app.group[ 'group:admin' ] = {
  '/nodes': { layout: 'dash', sidebar: 'Sidebar', content: 'views/NodesView', middleware: [ 'auth', 'admin' ] },
  '/admin/templates': { layout: 'dash', sidebar: 'Sidebar', content: 'views/TemplatesView', middleware: [ 'auth', 'admin' ] },
  '/admin/plans': { layout: 'dash', sidebar: 'Sidebar', content: 'views/PlansView', middleware: [ 'auth', 'admin' ] },
  '/admin/dns': { layout: 'dash', sidebar: 'Sidebar', content: 'views/AdminDnsView', middleware: [ 'auth', 'admin' ] },
  '/admin/ops': { layout: 'dash', sidebar: 'Sidebar', content: 'views/AdminOpsView', middleware: [ 'auth', 'admin' ] },
  '/admin/tether': { layout: 'dash', sidebar: 'Sidebar', content: 'views/TetherView', middleware: [ 'auth', 'admin' ] },
  '/admin/users': { layout: 'dash', sidebar: 'Sidebar', content: 'views/UsersView', middleware: [ 'auth', 'admin' ] },
  '/admin/audit': { layout: 'dash', sidebar: 'Sidebar', content: 'views/AuditView', middleware: [ 'auth', 'admin' ] }
};

app.route[ '/*' ] = { redirect: '/servers' };
