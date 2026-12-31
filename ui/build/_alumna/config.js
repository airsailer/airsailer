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
		"/_views/nodes": {
			"areas": {
				"main": "views/NodesView"
			},
			"redirect": null,
			"layout": null,
			"middleware": []
		},
		"/_views/templates": {
			"areas": {
				"main": "views/TemplatesView"
			},
			"redirect": null,
			"layout": null,
			"middleware": []
		},
		"/_views/plans": {
			"areas": {
				"main": "views/PlansView"
			},
			"redirect": null,
			"layout": null,
			"middleware": []
		},
		"/_views/admin-dns": {
			"areas": {
				"main": "views/AdminDnsView"
			},
			"redirect": null,
			"layout": null,
			"middleware": []
		},
		"/_views/admin-ops": {
			"areas": {
				"main": "views/AdminOpsView"
			},
			"redirect": null,
			"layout": null,
			"middleware": []
		},
		"/_views/servers": {
			"areas": {
				"main": "views/ServersView"
			},
			"redirect": null,
			"layout": null,
			"middleware": []
		},
		"/_views/dns": {
			"areas": {
				"main": "views/DnsView"
			},
			"redirect": null,
			"layout": null,
			"middleware": []
		},
		"/_views/apps": {
			"areas": {
				"main": "views/AppsView"
			},
			"redirect": null,
			"layout": null,
			"middleware": []
		},
		"/_views/services": {
			"areas": {
				"main": "views/ServicesView"
			},
			"redirect": null,
			"layout": null,
			"middleware": []
		},
		"/_views/certs": {
			"areas": {
				"main": "views/CertsView"
			},
			"redirect": null,
			"layout": null,
			"middleware": []
		},
		"/_views/support": {
			"areas": {
				"main": "views/SupportView"
			},
			"redirect": null,
			"layout": null,
			"middleware": []
		},
		"/_views/tether": {
			"areas": {
				"main": "views/TetherView"
			},
			"redirect": null,
			"layout": null,
			"middleware": []
		},
		"/_views/orgs": {
			"areas": {
				"main": "views/OrgsView"
			},
			"redirect": null,
			"layout": null,
			"middleware": []
		},
		"/_views/users": {
			"areas": {
				"main": "views/UsersView"
			},
			"redirect": null,
			"layout": null,
			"middleware": []
		},
		"/_views/audit": {
			"areas": {
				"main": "views/AuditView"
			},
			"redirect": null,
			"layout": null,
			"middleware": []
		},
		"/_views/profile": {
			"areas": {
				"main": "views/ProfileView"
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
			"App"
		],
		"/_views/nodes": [
			"store",
			"ui/Place",
			"views/NodesView"
		],
		"/_views/templates": [
			"store",
			"views/TemplatesView"
		],
		"/_views/plans": [
			"store",
			"views/PlansView"
		],
		"/_views/admin-dns": [
			"store",
			"views/AdminDnsView"
		],
		"/_views/admin-ops": [
			"store",
			"views/AdminOpsView"
		],
		"/_views/servers": [
			"store",
			"views/ServersView"
		],
		"/_views/dns": [
			"store",
			"views/DnsView"
		],
		"/_views/apps": [
			"store",
			"views/AppsView"
		],
		"/_views/services": [
			"store",
			"views/ServicesView"
		],
		"/_views/certs": [
			"store",
			"views/CertsView"
		],
		"/_views/support": [
			"store",
			"views/SupportView"
		],
		"/_views/tether": [
			"store",
			"views/TetherView"
		],
		"/_views/orgs": [
			"store",
			"views/OrgsView"
		],
		"/_views/users": [
			"store",
			"views/UsersView"
		],
		"/_views/audit": [
			"store",
			"views/AuditView"
		],
		"/_views/profile": [
			"store",
			"qr",
			"views/ProfileView"
		],
		"/*": [
			"store",
			"ui/Place",
			"App"
		]
	}
};
