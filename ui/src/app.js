app.areas = [ 'main' ];

app.route[ '/' ] = { main: 'App' };

// Register view components so Alumna compiles each into its own lazy-loaded chunk.
app.route[ '/_views/nodes' ] = { main: 'views/NodesView' };
app.route[ '/_views/templates' ] = { main: 'views/TemplatesView' };
app.route[ '/_views/plans' ] = { main: 'views/PlansView' };
app.route[ '/_views/admin-dns' ] = { main: 'views/AdminDnsView' };
app.route[ '/_views/admin-ops' ] = { main: 'views/AdminOpsView' };
app.route[ '/_views/servers' ] = { main: 'views/ServersView' };
app.route[ '/_views/dns' ] = { main: 'views/DnsView' };
app.route[ '/_views/apps' ] = { main: 'views/AppsView' };
app.route[ '/_views/services' ] = { main: 'views/ServicesView' };
app.route[ '/_views/certs' ] = { main: 'views/CertsView' };
app.route[ '/_views/support' ] = { main: 'views/SupportView' };
app.route[ '/_views/tether' ] = { main: 'views/TetherView' };
app.route[ '/_views/orgs' ] = { main: 'views/OrgsView' };
app.route[ '/_views/users' ] = { main: 'views/UsersView' };
app.route[ '/_views/audit' ] = { main: 'views/AuditView' };
app.route[ '/_views/profile' ] = { main: 'views/ProfileView' };

app.route[ '/*' ] = { main: 'App' };
