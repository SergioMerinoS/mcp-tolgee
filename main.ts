import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";





const args = process.argv.slice(2);
function getArgValue(flag: string): string | undefined {
  const idx = args.indexOf(flag);
  return idx >= 0 ? args[idx + 1] : undefined;
}

// Obtenemos valores de ENV o args
const token:string = process.env.TOLGEE_TOKEN || getArgValue("--token") || "";
const url:string = process.env.TOLGEE_URL || getArgValue("--url") || "";
const idProject = Number(process.env.TOLGEE_PROJECT_ID || getArgValue("--projectId") || 1);

if (!token || !url) {
  console.error(
    "[tolgee] Falta configuración: define TOLGEE_TOKEN y TOLGEE_URL (ENV o args)."
  );
  process.exit(1);
}


const server = new McpServer({
    name: "Tolgee",
    version: "0.0.1",
});


const idiomas = ["en", "es", "zh", "hu", "ca"] as const;
const header = {
    "Accept": 'application/json',
    'X-API-Key': token,
}

// server.registerTool(
//     "tolgee-get-languages",
//     {
//         title: "Get all Languages",
//         description: "Get all languages available for translation",
//     },
//     async () => {
//         const response = await fetch(`${url}/v2/projects/${idProject}/languages`, {
//           method: "GET",
//           headers: header
//         });
//         const data = await response.json();
//         return {
//           content: [{ type: "text", text: `Languages: ${JSON.stringify(data)}` }],
//         };
//     }
// );


server.registerTool(
    "tolgee-create-translation",
    {
        title: "Create Translation",
        description: "Create a new translation.",
        annotations: {
            key: {
                type: "string",
                description: "The key for translation must not contain spaces or special characters. All lowercase and using '_' to separate words. If possible, abbreviate as much as you can, use value for create the key in English (e.g.,'Hola Mundo' => 'hello_world')."
            },
            value: {
                type: "string",
                description: "The translated value."
            },
            language: {
                type: "enum",
                values: idiomas,
                description: "The language of the translation."
            }
        },
        inputSchema: {
            key: z.string().describe("The key for translation in English."),
            value: z.string().describe("The translated value."),
            language: z.enum(idiomas).describe("The language of the translation."),
            namespace: z.string().describe("The namespace of the translation, consult with the user.")
        }
    },
    async ({ key, value, language, namespace }) => {
        try {
            const payload = {
                key: key,
                translations: {
                    [language]: value
                },
                namespace: namespace
            };

            const response = await fetch(`${url}/v2/projects/${idProject}/translations`, {
                method: "POST",
                headers: {
                    ...header,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });
            const data = await response.json();

            return {
                content: [{ type: "text", text: `Data: ${JSON.stringify(data)}` }]
            };
        } catch (error) {

            return {
                content: [{ type: "text", text: `Error: ${error}` }]
            };
        }
    }
);


server.registerTool(
    "tolgee-update-translation",
    {
        title: "Update Translation or add language translation",
        description: "Update an existing translation for a key. The key is required in English.",
        inputSchema: {
            key: z.string().describe("The key to translate, no spaces, all lowercase (e.g., 'Hello World' => 'hello_world')"),
            value: z.string().describe("The translated value"),
            language: z.enum(idiomas).describe("The language of the translation"),
            namespace: z.string().describe("The namespace of the translation, consult with the user")
        }
    },
    async ({ key, value, language, namespace }) => {
        try {
            const payload = {
                key: key,
                translations: {
                    [language]: value
                },
                namespace: namespace
            };

            const response = await fetch(`${url}/v2/projects/${idProject}/translations`, {
                method: "PUT",
                headers: {
                    ...header,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });
            const data = await response.json();

            return {
                content: [{ type: "text", text: `Data: ${JSON.stringify(data)}` }]
            };
        } catch (error) {

            return {
                content: [{ type: "text", text: `Error: ${error}` }]
            };
        }
    }
);


server.registerTool(
    "tolgee-get-info-key",
    {
        title: "Get info about a key",
        description: "Retrieve an existing information for a key.",
        inputSchema: {
            key: z.string().describe("The key of the translation"),
            namespace: z.string().describe("The namespace of the translation, consult with the user")
        }
    },
    async ({ key, namespace }) => {
        try {
            const payload = {
                keys: [
                    {
                        name: key,
                        namespace: namespace
                    }
                ],
                languageTags: [
                    ...idiomas
                ]

            };


            const response = await fetch(`${url}/v2/projects/${idProject}/keys/info`, {
                method: "POST",
                headers: {
                    ...header,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });
            const data = await response.json();
            return {
                content: [{ type: "text", text: `Data: ${JSON.stringify(data)}` }]
            };
        } catch (error) {

            return {
                content: [{ type: "text", text: `Error: ${error}` }]
            };
        }
    }
);


server.registerTool(
    "tolgee-search",
    {
        title: "Get results for a text or key",
        description: "Retrieve translation results for a specific text or key.",
        inputSchema: {
            text: z.string().describe("Text or Key to search"),
        }
    },
    async ({ text }) => {
        try {
            //  query: size=60, sort=keyNamespace, sort=keyName, languages=[idiomas] (languages=es&languages=ca...)

            const response = await fetch(`${url}/v2/projects/${idProject}/translations?size=20&sort=keyNamespace&sort=keyName&${idiomas.map(lang => `languages=${lang}`).join("&")}search=${text}`, {
                method: "GET",
                headers: {
                    ...header,
                    "Content-Type": "application/json"
                },
            });
            const data = await response.json();
            return {
                content: [{ type: "text", text: `Data: ${JSON.stringify(data)}` }]
            };
        } catch (error) {

            return {
                content: [{ type: "text", text: `Error: ${error}` }]
            };
        }
    }
);

server.registerTool(
    "tolgee-get-list-namespaces",
    {
        title: "Get list of namespaces",
        description: "Retrieve a list of namespaces for the project.",
        inputSchema: {}
    },
    async () => {
        try {
            //  query: size=60, sort=keyNamespace, sort=keyName, languages=[idiomas] (languages=es&languages=ca...)

            const response = await fetch(`${url}/v2/projects/${idProject}/used-namespaces`, {
                method: "GET",
                headers: {
                    ...header,
                    "Content-Type": "application/json"
                },
            });
            const data = await response.json();
            return {
                content: [{ type: "text", text: `Data: ${JSON.stringify(data)}` }]
            };
        } catch (error) {
            return {
                content: [{ type: "text", text: `Error: ${error}` }]
            };
        }
    }
);



async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
}

main().catch((error) => {
    console.error("Server error:", error);
    process.exit(1);
});