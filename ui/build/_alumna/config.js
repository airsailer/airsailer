export default {
	"dev": false,
	"base": "",
	"ssg": true,
	"areas": [
		"sidebar",
		"content"
	],
	"routes": {
		"/login": {
			"areas": {
				"content": "Login"
			},
			"redirect": null,
			"layout": null,
			"middleware": [
				"guest"
			],
			"ssg": true
		},
		"/totp": {
			"areas": {
				"content": "Totp"
			},
			"redirect": null,
			"layout": null,
			"middleware": [],
			"ssg": false
		},
		"/": {
			"areas": {},
			"redirect": "/servers",
			"layout": null,
			"middleware": []
		},
		"/nodes": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/NodesView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth",
				"admin"
			]
		},
		"/*": {
			"areas": {},
			"redirect": "/servers",
			"layout": null,
			"middleware": []
		},
		"/servers": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/ServersView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth"
			]
		},
		"/dns": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/DnsView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth"
			]
		},
		"/dns/:id": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/DnsView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth"
			]
		},
		"/apps": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/AppsView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth"
			]
		},
		"/databases": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/ServicesView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth"
			]
		},
		"/cache": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/ServicesView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth"
			]
		},
		"/storage": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/ServicesView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth"
			]
		},
		"/certificates": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/CertsView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth"
			]
		},
		"/support": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/SupportView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth"
			]
		},
		"/support/:id": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/SupportView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth"
			]
		},
		"/orgs": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/OrgsView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth"
			]
		},
		"/orgs/:id": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/OrgsView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth"
			]
		},
		"/profile": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/ProfileView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth"
			]
		},
		"/admin/templates": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/TemplatesView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth",
				"admin"
			]
		},
		"/admin/plans": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/PlansView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth",
				"admin"
			]
		},
		"/admin/dns": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/AdminDnsView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth",
				"admin"
			]
		},
		"/admin/ops": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/AdminOpsView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth",
				"admin"
			]
		},
		"/admin/ips": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/AdminOpsView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth",
				"admin"
			]
		},
		"/admin/backups": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/AdminOpsView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth",
				"admin"
			]
		},
		"/admin/email": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/AdminOpsView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth",
				"admin"
			]
		},
		"/admin/support": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/AdminOpsView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth",
				"admin"
			]
		},
		"/admin/tether": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/TetherView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth",
				"admin"
			]
		},
		"/admin/users": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/UsersView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth",
				"admin"
			]
		},
		"/admin/roles": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/RolesView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth",
				"admin"
			]
		},
		"/admin/audit": {
			"areas": {
				"sidebar": "Sidebar",
				"content": "views/AuditView"
			},
			"redirect": null,
			"layout": "dash",
			"middleware": [
				"auth",
				"admin"
			]
		}
	},
	"layouts": {
		"dash": {
			"component": "layouts/Dash",
			"areas": [
				"sidebar",
				"content"
			]
		}
	},
	"middleware": [],
	"deps": {
		"/login": [
			"store",
			"Login"
		],
		"/totp": [
			"store",
			"Totp"
		],
		"/": [],
		"/nodes": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"views/NodesView"
		],
		"/*": [],
		"/servers": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"OsIcon",
			"views/ServersView"
		],
		"/dns": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"views/DnsView"
		],
		"/dns/:id": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"views/DnsView"
		],
		"/apps": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"WizardStepper",
			"LiveOperationStepper",
			"views/AppsView"
		],
		"/databases": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"LiveOperationStepper",
			"views/ServicesView"
		],
		"/cache": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"LiveOperationStepper",
			"views/ServicesView"
		],
		"/storage": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"LiveOperationStepper",
			"views/ServicesView"
		],
		"/certificates": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"views/CertsView"
		],
		"/support": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"views/SupportView"
		],
		"/support/:id": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"views/SupportView"
		],
		"/orgs": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"views/OrgsView"
		],
		"/orgs/:id": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"views/OrgsView"
		],
		"/profile": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"qr",
			"views/ProfileView"
		],
		"/admin/templates": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"views/TemplatesView"
		],
		"/admin/plans": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"views/PlansView"
		],
		"/admin/dns": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"views/AdminDnsView"
		],
		"/admin/ops": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"views/AdminOpsView"
		],
		"/admin/ips": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"views/AdminOpsView"
		],
		"/admin/backups": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"views/AdminOpsView"
		],
		"/admin/email": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"views/AdminOpsView"
		],
		"/admin/support": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"views/AdminOpsView"
		],
		"/admin/tether": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"views/TetherView"
		],
		"/admin/users": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"views/UsersView"
		],
		"/admin/roles": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"views/RolesView"
		],
		"/admin/audit": [
			"store",
			"ui/Place",
			"ui/Dialog",
			"layouts/Dash",
			"Sidebar",
			"views/AuditView"
		]
	},
	"css": []
};
