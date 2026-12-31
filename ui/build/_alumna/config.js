export default {
	"dev": false,
	"base": "",
	"ssg": false,
	"areas": [
		"main"
	],
	"routes": {
		"/": {
			"areas": {
				"main": "App"
			},
			"redirect": null,
			"layout": null,
			"middleware": []
		},
		"/*": {
			"areas": {
				"main": "App"
			},
			"redirect": null,
			"layout": null,
			"middleware": []
		}
	},
	"layouts": {},
	"middleware": [],
	"deps": {
		"/": [
			"store",
			"ui/Place",
			"views/NodesView",
			"views/TemplatesView",
			"views/PlansView",
			"views/AdminDnsView",
			"views/AdminOpsView",
			"views/ServersView",
			"views/DnsView",
			"views/AppsView",
			"views/ServicesView",
			"views/CertsView",
			"views/SupportView",
			"views/TetherView",
			"views/OrgsView",
			"views/UsersView",
			"views/AuditView",
			"qr",
			"views/ProfileView",
			"App"
		],
		"/*": [
			"store",
			"ui/Place",
			"views/NodesView",
			"views/TemplatesView",
			"views/PlansView",
			"views/AdminDnsView",
			"views/AdminOpsView",
			"views/ServersView",
			"views/DnsView",
			"views/AppsView",
			"views/ServicesView",
			"views/CertsView",
			"views/SupportView",
			"views/TetherView",
			"views/OrgsView",
			"views/UsersView",
			"views/AuditView",
			"qr",
			"views/ProfileView",
			"App"
		]
	}
};
