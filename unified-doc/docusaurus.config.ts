import {themes as prismThemes} from 'prism-react-renderer';
import type {Config, PluginConfig} from '@docusaurus/types';
import type {ScalarOptions} from '@scalar/docusaurus';
import type * as Preset from '@docusaurus/preset-classic';
import * as path from "node:path";
import {
    LogLevel,
    remarkCodeSections,
    remarkReplaceMetaUrl,
    remarkScopedPath,
    remarkYouTube
} from "@netfoundry/docusaurus-theme/plugins";
import remarkGithubAdmonitionsToDirectives from "remark-github-admonitions-to-directives";
import {pluginHotjar, pluginReo} from "@netfoundry/docusaurus-theme/node";
import {unifiedPickerColumns} from "@netfoundry/docusaurus-theme";
import {PublishConfig} from 'src/components/docusaurus'
import {zrokDocsPluginConfig, zrokRedirects} from "./_remotes/zrok/website/docusaurus-plugin-zrok-docs.ts";
import {onpremRedirects} from "./_remotes/selfhosted/docusaurus/docusaurus-plugin-onprem-docs.ts";
import {platformDocsPluginConfig, platformRedirects} from "./_remotes/platform/docusaurus/docusaurus-plugin-platform-docs.ts";
import {openzitiDocsPluginConfig, openzitiRedirects} from "./_remotes/openziti/docusaurus/docusaurus-plugin-openziti-docs.ts";
import {zlanPluginConfig} from "./_remotes/zlan/docusaurus/docusaurus-plugin-zlan-docs.ts";
import {redirects} from "./redirects.ts";
import {dataconnectorDocsPluginConfig} from "./_remotes/data-connector/docusaurus/docusaurus-plugin-dataconnector-docs.ts";
import {customerConnectDocsPluginConfig} from "./_remotes/customer-connect/docusaurus/docusaurus-plugin-customer-connect-docs.ts";
import {zitiCniDocsPluginConfig} from "./_remotes/ziti-cni/docusaurus/docusaurus-plugin-ziti-cni-docs.ts";

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)
const frontdoor = `./_remotes/frontdoor`;
const selfhosted = `./_remotes/selfhosted`;
const openziti = `./_remotes/openziti`;
const zrokRoot = `./_remotes/zrok/website`;
const zlan = `./_remotes/zlan`;
const platform = `./_remotes/platform`;
const dataConnector = `./_remotes/data-connector`;
const customerConnect = `./_remotes/customer-connect`;
const ziticni = `./_remotes/ziti-cni`;
const llmGateway = `./docs/llm-gateway`;
const mcpGateway = `./docs/mcp-gateway`;

const isVercel = process.env.IS_VERCEL === 'true';
const docsBase = isVercel ? '/' : '/docs/';


// On Vercel previews, the baseUrl needs to be '/', routes need a 'docs/' prefix to match hardcoded /docs/ links in remote content.
// On default non-Vercel-preview builds baseUrl is '/docs/'
function routeBase(name: string) {
    return isVercel ? `docs/${name}` : name;
}

const buildMask = parseInt(process.env.DOCUSAURUS_BUILD_MASK ?? "0x7FF", 16);

const BUILD_FLAGS = {
    NONE:           0x0,
    OPENZITI:       0x1,
    FRONTDOOR:      0x2,
    SELFHOSTED:     0x4,
    ZROK:           0x8,
    ZLAN:           0x10,
    PLATFORM:       0x20,
    DATA_CONNECTOR: 0x40,
    LLM_GATEWAY:        0x80,
    MCP_GATEWAY:        0x100,
    CUSTOMER_CONNECT:   0x200,
    ZITICNI:            0x400,
};

function build(flag: number) {
    return (buildMask & flag) !== 0;
}

const staging: PublishConfig = {
    docusaurus: {
        url: 'https://netfoundry.io'
    },
    algolia: {
        appId: 'QRGW6TJXHP',
        apiKey: '267457291182a398c5ee19fcb0bcae77',
        indexName: 'nfdocs_stg',
    },
    hotjar: {
        id: "6443487"
    },
    google: {
        tag: 'GTM-5SF399H3'
    },
    reo: {
        clientId: '3bcf34995ffda6d'
    },
}

const prod: PublishConfig = {
    docusaurus: {
        url: 'https://netfoundry.io'
    },
    algolia: {
        appId: 'UWUTF7ESUI',
        apiKey: '3a4a0691d0e8e3bb7c27c702c6a86ea9',
        indexName: 'nfdocs',
    },
    hotjar: {
        id: "6506483"
    },
    google: {
        tag: 'GTM-NHX4DX56'
    },
    reo: {
        clientId: '3bcf34995ffda6d'
    },
}

const cfg: PublishConfig = process.env.DOCUSAURUS_PUBLISH_ENV === 'prod' ? prod : staging;

const REMARK_MAPPINGS = [
    { from: '@selfhosteddocs', to: `${docsBase}selfhosted` },
    { from: '@openzitidocs', to: `${docsBase}openziti`},
    { from: '@openziti2x',   to: `${docsBase}openziti`},
    { from: '@openziti1x',   to: `${docsBase}openziti/maint`},
    { from: '@zrokdocs', to: `${docsBase}zrok`},
    { from: '@frontdoordocs', to: `${docsBase}frontdoor`},
    { from: '@zlandocs', to: `${docsBase}zlan`},
    { from: '@platformdocs', to: `${docsBase}platform`},
    { from: '@dataconnectordocs', to: `${docsBase}dataconnector`},
    { from: '@llmgatewaydocs', to: `${docsBase}llm-gateway`},
    { from: '@mcpgatewaydocs', to: `${docsBase}mcp-gateway`},
    { from: '@customerconnectdocs', to: `${docsBase}customer-connect`},
    { from: '@ziticnidocs', to: `${docsBase}ziti-cni`},
    { from: '@static', to: docsBase},
    { from: '/openziti',   to: `${docsBase}${routeBase('openziti')}`   },
    { from: '/frontdoor',  to: `${docsBase}${routeBase('frontdoor')}`  },
    { from: '/selfhosted', to: `${docsBase}${routeBase('selfhosted')}` },
    { from: '/zrok',       to: `${docsBase}${routeBase('zrok')}`       },
    { from: '/zlan',       to: `${docsBase}${routeBase('zlan')}`       },
    { from: '/platform',   to: `${docsBase}${routeBase('platform')}`   },
    { from: '/dataconnector', to: `${docsBase}${routeBase('dataconnector')}` },
    { from: '/ziti-cni',   to: `${docsBase}${routeBase('ziti-cni')}`   },
];

console.log("CANONICAL URL          : " + cfg.docusaurus.url);
console.log("DOCUSAURUS_PUBLISH_ENV : " + process.env.DOCUSAURUS_PUBLISH_ENV)
console.log("    docsBase           : " + docsBase);
console.log("    algolia index      : " + cfg.algolia.indexName);
console.log("    build mask         : " + buildMask);
console.log("    hotjar app         : " + cfg.hotjar.id);
console.log('REMARK_MAPPINGS:', JSON.stringify(REMARK_MAPPINGS, null, 2));


// Promotes the %%HEADING_ID:slug%% marker (emitted by the site-level preprocessor
// for .mdx files that originally used `## Heading {#slug}` syntax) into the
// heading's real `id` attribute. This is the AST-stage counterpart to the
// preprocessor: together they replace Docusaurus's built-in {#id} handling for
// .mdx files (which doesn't survive MDX micromark tokenization under
// future.v4 / 3.10+), while producing real heading IDs that Docusaurus's anchor
// validator can see.
function remarkPromoteHeadingId() {
    const {visit} = require('unist-util-visit');
    return (tree: any) => {
        visit(tree, 'heading', (node: any) => {
            const last = node.children[node.children.length - 1];
            if (!last || last.type !== 'text') return;
            const m = last.value.match(/^(.*?)\s*xHIDx([a-zA-Z][\w-]*)xHIDx\s*$/s);
            if (!m) return;
            last.value = m[1].replace(/\s+$/, '');
            if (last.value === '') node.children.pop();
            node.data = node.data || {};
            node.data.id = m[2];
            node.data.hProperties = node.data.hProperties || {};
            node.data.hProperties.id = m[2];
        });
    };
}

function extendDocsPlugins(plugin: PluginConfig): PluginConfig {
    if (!Array.isArray(plugin)) return plugin;

    const [pluginName, config] = plugin;

    config.beforeDefaultRemarkPlugins = [
        ...(config.beforeDefaultRemarkPlugins || []),
        remarkPromoteHeadingId,
        remarkGithubAdmonitionsToDirectives,
    ];

    config.remarkPlugins = [
        ...(config.remarkPlugins || []),
        [remarkScopedPath, { mappings: REMARK_MAPPINGS, logLevel: LogLevel.Silent }],
        [remarkCodeSections, { logLevel: LogLevel.Silent }],
    ];

    return [pluginName, config];
}

function dumpRoutes() {
    return {
        name: 'dump-routes',
        async allContentLoaded({allContent, actions}: any) {
            const fs = require('node:fs');

            // route list (most stable in v3)
            const routes = actions.routesPaths ?? actions.routePaths ?? [];

            // optional: also dump plugin content ids so you can correlate routes
            fs.writeFileSync(
                'routes.json',
                JSON.stringify({routes, allContent}, null, 2),
            );
        },
    };
}

function assertNoDocsPrefix() {
    return (tree: any, file: any) => {
        const p = String(file.path || '');
        const {visit} = require('unist-util-visit');

        visit(tree, 'link', (node: any) => {
            if (typeof node.url === 'string' && node.url.startsWith('/docs/')) {
                console.log(`[assertNoDocsPrefix] ${p} url=${node.url}`);
            }
        });

        visit(tree, 'jsx', (node: any) => {
            if (typeof node.value === 'string' && node.value.includes('"/docs/')) {
                console.log(`[assertNoDocsPrefix] ${p} jsx contains "/docs/`);
            }
        });
    };
}


const config: Config = {
    title: 'NetFoundry Documentation',
    tagline: 'Documentation for NetFoundry products and projects',
    favicon: 'https://raw.githubusercontent.com/netfoundry/branding/refs/heads/main/images/png/icon/netfoundry-icon-color.png',

    // Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
    future: {
        v4: true, // Improve compatibility with the upcoming Docusaurus v4
    },

    // Set the production url of your site here
    url: cfg.docusaurus.url,
    // Set the /<baseUrl>/ pathname under which your site is served
    // For GitHub pages deployment, it is often '/<projectName>/'
    baseUrl: docsBase,
    // trailingSlash: false, leave as is

    // GitHub pages deployment config.
    // If you aren't using GitHub pages, you don't need these.
    organizationName: 'netfoundry', // Usually your GitHub org/user name.
    projectName: 'netfoundry', // Usually your repo name.

    onBrokenLinks: 'throw',

    // Even if you don't use internationalization, you can use this field to set
    // useful metadata like html lang. For example, if your site is Chinese, you
    // may want to replace "en" with "zh-Hans".
    i18n: {
        defaultLocale: 'en',
        locales: ['en'],
    },
    markdown: {
        hooks: {
            onBrokenMarkdownLinks: "throw"
        },
        mermaid: true,
        // Per-file detection by extension: .md uses CommonMark (looser, accepts
        // {#heading-id}, raw <!-- comments -->, stray braces), .mdx uses strict MDX.
        // Important under future.v4 -- without this, .md files get MDX-parsed and
        // upstream content from _remotes/ breaks.
        format: 'detect',
        // Source-level rewrites for .mdx files from upstream remotes that use
        // CommonMark-only syntax (HTML comments, `{#id}` heading anchors). Runs
        // before MDX micromark tokenization, so we can transform without forking
        // upstream content. Only .mdx files are touched; .md files already parse
        // as CommonMark under format:'detect'.
        preprocessor: ({filePath, fileContent}) => {
            if (!filePath.endsWith('.mdx')) return fileContent;
            let out = fileContent;
            // <!-- ... --> -> {/* ... */}  (works for single- and multi-line)
            out = out.replace(/<!--([\s\S]*?)-->/g, (_m, body) => `{/*${body}*/}`);
            // `## Heading {#id}` -> `## Heading xHIDxidxHIDx`. MDX strict mode
            // treats `{` as a JSX expression start so the original syntax fails;
            // the marker is plain alphanumeric text (no `:` or `%`, which MDX
            // splits text nodes on) that survives micromark tokenization, and is
            // then promoted to a real heading `id` by remarkPromoteHeadingId.
            // The result is an actual <h2 id="..."> that Docusaurus's anchor
            // validator sees.
            out = out.replace(
                /^(#{1,6}[ \t]+.+?)[ \t]*\{#([a-zA-Z][\w-]*)\}[ \t]*$/gm,
                '$1 xHIDx$2xHIDx'
            );
            return out;
        },
    },
    staticDirectories: [
        'static',
        '_remotes/frontdoor/docusaurus/static/',
        '_remotes/selfhosted/docusaurus/static/',
        '_remotes/openziti/docusaurus/static/',
        '_remotes/zlan/docusaurus/static/',
        '_remotes/platform/docusaurus/static/',
        '_remotes/customer-connect/docusaurus/static/',
        '_remotes/ziti-cni/docusaurus/static/',
        `${zrokRoot}/static/`,
        `${zrokRoot}/docs/images`
    ],
    customFields: {
        DOCUSAURUS_BASE_PATH: docsBase,
        DOCUSAURUS_DOCS_PATH: docsBase,
        OPENZITI_DOCS_BASE: `${docsBase}openziti`,
        UNIFIED_DOC_PATH: true,
        ALGOLIA_APPID: cfg.algolia.appId,
        ALGOLIA_APIKEY: cfg.algolia.apiKey,
        ALGOLIA_INDEXNAME: cfg.algolia.indexName,
    },
    themes: [
        ['@docusaurus/theme-classic', {
            customCss: [
                require.resolve('./src/css/custom.css'),
                require.resolve('@netfoundry/docusaurus-theme/css/product-picker.css'),
                require.resolve('@scalar/docusaurus/dist/theme.css'),
            ],
        }],
        '@netfoundry/docusaurus-theme',
        '@docusaurus/theme-mermaid',
        '@docusaurus/theme-search-algolia',
    ],
    plugins: [
        function emitDocsBase() {
            return {
                name: 'emit-docs-base',
                async loadContent() {
                    const fs = require('fs');
                    const dir = path.resolve(__dirname, 'src/generated');
                    if (!fs.existsSync(dir)) fs.mkdirSync(dir, {recursive: true});
                    const outPath = path.resolve(dir, 'docsBase.ts');
                    const docsLinkBase = `${docsBase}${isVercel ? 'docs/' : ''}`;
                    const content = `// auto-generated — do not commit\nexport const DOCS_BASE = '${docsLinkBase}';\n`;
                    fs.writeFileSync(outPath, content);
                    console.log(`\n✅  [emit-docs-base] wrote DOCS_BASE='${docsLinkBase}' → ${outPath}\n`);
                },
            };
        },
        '@docusaurus/plugin-debug',
        function webpackAliases() {
            return {
                name: 'unified-doc-webpack-aliases',
                configureWebpack(config:any, isServer:any) {
                    return {
                        resolve: {
                            alias: {
                                '@openziti':         path.resolve(__dirname, `${openziti}/docusaurus`),
                                '@openziti_remotes': path.resolve(__dirname, `${openziti}/docusaurus/docs/_remotes`),
                                '@frontdoor': path.resolve(__dirname, `${frontdoor}/docusaurus`),
                                '@selfhosted': path.resolve(__dirname, `${selfhosted}/docusaurus`),
                                '@zlan': path.resolve(__dirname, `${zlan}/docusaurus`),
                                '@zrok': path.resolve(__dirname, `${zrokRoot}`),
                                '@zrokroot': path.resolve(__dirname, `${zrokRoot}`),
                                '@staticdir': path.resolve(__dirname, `docusaurus/static`),
                                '@platform': path.resolve(__dirname, `${platform}/docusaurus`),
                                '@dataconnector': path.resolve(__dirname, `${dataConnector}/docusaurus`),
                                '@customerconnectdocs': path.resolve(__dirname, `${customerConnect}/docusaurus`),
                                '@ziticni': path.resolve(__dirname, `${ziticni}/docusaurus`),
                            },
                        },
                        module: {
                            rules: [
                                {
                                    test: /\.ya?ml$/,
                                    use: 'yaml-loader',
                                },
                            ],
                        },
                    };
                },
            };
        },

        ['@docusaurus/plugin-content-pages',{path: 'src/pages',routeBasePath: '/'}],
        build(BUILD_FLAGS.FRONTDOOR) && ['@docusaurus/plugin-content-pages',{id: `frontdoor-pages`, path: `${frontdoor}/docusaurus/src/pages`, routeBasePath: `/${routeBase('frontdoor')}`}],
        build(BUILD_FLAGS.SELFHOSTED) && ['@docusaurus/plugin-content-pages',{id: `selfhosted-pages`, path: `${selfhosted}/docusaurus/src/pages`, routeBasePath: `/${routeBase('selfhosted')}`}],
        build(BUILD_FLAGS.OPENZITI) && ['@docusaurus/plugin-content-pages',{id: `openziti-pages`, path: `${openziti}/docusaurus/src/pages`, routeBasePath: `/${routeBase('openziti')}`}],
        build(BUILD_FLAGS.ZLAN) && ['@docusaurus/plugin-content-pages',{id: `zlan-pages`, path: `${zlan}/docusaurus/src/pages`, routeBasePath: `/${routeBase('zlan')}`}],
        build(BUILD_FLAGS.ZROK) && ['@docusaurus/plugin-content-pages',{id: `zrok-pages`, path: `${zrokRoot}/src/pages`, routeBasePath: `/${routeBase('zrok')}`}],
        build(BUILD_FLAGS.PLATFORM) && ['@docusaurus/plugin-content-pages',{id: `platform-pages`, path: `${platform}/docusaurus/src/pages`, routeBasePath: `/${routeBase('platform')}`}],
        build(BUILD_FLAGS.DATA_CONNECTOR) && ['@docusaurus/plugin-content-pages',{id: `dataconnector-pages`, path: `${dataConnector}/docusaurus/src/pages`, routeBasePath: `/${routeBase('dataconnector')}`}],
        build(BUILD_FLAGS.CUSTOMER_CONNECT) && ['@docusaurus/plugin-content-pages',{id: `customer-connect-pages`, path: `${customerConnect}/docusaurus/src/pages`, routeBasePath: `/${routeBase('customer-connect')}`}],
        build(BUILD_FLAGS.ZITICNI) && ['@docusaurus/plugin-content-pages',{id: `ziticni-pages`, path: `${ziticni}/docusaurus/src/pages`, routeBasePath: `/${routeBase('ziti-cni')}`}],
        build(BUILD_FLAGS.ZROK) && extendDocsPlugins(zrokDocsPluginConfig(zrokRoot, REMARK_MAPPINGS, routeBase('zrok'))),
        build(BUILD_FLAGS.SELFHOSTED) && [
            '@docusaurus/plugin-content-docs',
            {
                id: 'selfhosted',
                path: `${selfhosted}/docusaurus/docs`,
                routeBasePath: routeBase('selfhosted'),
                sidebarPath: `${selfhosted}/docusaurus/sidebars.ts`,
                includeCurrentVersion: true,
                beforeDefaultRemarkPlugins: [
                    remarkGithubAdmonitionsToDirectives,
                ],
                remarkPlugins: [
                    [remarkScopedPath, { mappings: REMARK_MAPPINGS, debug: false }],
                    [remarkCodeSections, { logLevel: LogLevel.Silent }],
                ],
            },
        ],
        build(BUILD_FLAGS.FRONTDOOR) && [
            '@docusaurus/plugin-content-docs',
            {
                id: 'frontdoor', // do not change - affects algolia search
                path: `${frontdoor}/docusaurus/docs`,
                routeBasePath: routeBase('frontdoor'),
                sidebarPath: `${frontdoor}/docusaurus/sidebars.ts`,
                includeCurrentVersion: true,
                beforeDefaultRemarkPlugins: [
                    remarkGithubAdmonitionsToDirectives,
                ],
                remarkPlugins: [
                    [remarkScopedPath, { mappings: REMARK_MAPPINGS, logLevel: LogLevel.Silent}],
                    [remarkCodeSections, { logLevel: LogLevel.Silent }],
                ],
            },
        ],
        build(BUILD_FLAGS.OPENZITI) && extendDocsPlugins(openzitiDocsPluginConfig(`${openziti}/docusaurus`, REMARK_MAPPINGS, routeBase('openziti'))),
        build(BUILD_FLAGS.ZLAN) && [
            '@docusaurus/plugin-content-docs',
            {
                id: 'zlan', // do not change - affects algolia search
                path: `${zlan}/docusaurus/docs`,
                routeBasePath: routeBase('zlan'),
                sidebarPath: `${zlan}/docusaurus/sidebars.ts`,
                includeCurrentVersion: true,
                beforeDefaultRemarkPlugins: [
                    remarkGithubAdmonitionsToDirectives,
                ],
                remarkPlugins: [
                    [remarkScopedPath, { mappings: REMARK_MAPPINGS, logLevel: LogLevel.Silent }],
                    [remarkCodeSections, { logLevel: LogLevel.Silent }],
                ],
            },
        ],
        build(BUILD_FLAGS.PLATFORM) && platformDocsPluginConfig(
            `${platform}/docusaurus`,
            REMARK_MAPPINGS,
            routeBase('platform'),
        ),
        build(BUILD_FLAGS.DATA_CONNECTOR) && extendDocsPlugins(
            dataconnectorDocsPluginConfig(
                `${dataConnector}/docusaurus`,
                REMARK_MAPPINGS,
                routeBase('dataconnector'),
            ),
        ),
        build(BUILD_FLAGS.CUSTOMER_CONNECT) && customerConnectDocsPluginConfig(
            `${customerConnect}/docusaurus`,
            REMARK_MAPPINGS,
            routeBase('customer-connect'),
        ),
        build(BUILD_FLAGS.ZITICNI) && extendDocsPlugins(
            zitiCniDocsPluginConfig(
                `${ziticni}/docusaurus`,
                REMARK_MAPPINGS,
                routeBase('ziti-cni'),
            ),
        ),
        build(BUILD_FLAGS.LLM_GATEWAY) && [
            '@docusaurus/plugin-content-docs',
            {
                id: 'llm-gateway',
                path: llmGateway,
                routeBasePath: routeBase('llm-gateway'),
                sidebarPath: './sidebars-llm-gateway.ts',
                beforeDefaultRemarkPlugins: [
                    remarkGithubAdmonitionsToDirectives,
                ],
                remarkPlugins: [
                    [remarkScopedPath, { mappings: REMARK_MAPPINGS, logLevel: LogLevel.Silent }],
                    [remarkCodeSections, { logLevel: LogLevel.Silent }],
                ],
            },
        ],
        build(BUILD_FLAGS.MCP_GATEWAY) && [
            '@docusaurus/plugin-content-docs',
            {
                id: 'mcp-gateway',
                path: mcpGateway,
                routeBasePath: routeBase('mcp-gateway'),
                sidebarPath: './sidebars-mcp-gateway.ts',
                beforeDefaultRemarkPlugins: [
                    remarkGithubAdmonitionsToDirectives,
                ],
                remarkPlugins: [
                    [remarkScopedPath, { mappings: REMARK_MAPPINGS, logLevel: LogLevel.Silent }],
                    [remarkCodeSections, { logLevel: LogLevel.Silent }],
                ],
            },
        ],
        ['@docusaurus/plugin-sitemap', { changefreq: "daily", priority: 0.8 }],
        [pluginHotjar, {}],
        [pluginReo, {}],
        ['@docusaurus/plugin-google-tag-manager', {id: `openziti-gtm`, containerId: cfg.google.tag}],
        build(BUILD_FLAGS.OPENZITI) && openzitiRedirects(routeBase('openziti')),
        build(BUILD_FLAGS.SELFHOSTED) && onpremRedirects(routeBase('selfhosted')),
        build(BUILD_FLAGS.ZROK) && zrokRedirects(routeBase('zrok')),
        build(BUILD_FLAGS.PLATFORM) && platformRedirects(routeBase('platform')),
        build(BUILD_FLAGS.ZLAN) && zlanPluginConfig(routeBase('zlan')),
        redirects(routeBase),
        build(BUILD_FLAGS.OPENZITI) && ['@scalar/docusaurus', {
            id: 'edge-client',
            label: 'Edge Client API reference',
            route: `/${routeBase('openziti')}/reference/developer/api/edge-client-api-reference`,
            showNavLink: false,
            configuration: {url: 'https://get.openziti.io/spec/client.yml', hideClientButton: true, hideTestRequestButton: true, searchHotKey: 'i'},
        } as ScalarOptions],
        build(BUILD_FLAGS.OPENZITI) && ['@scalar/docusaurus', {
            id: 'edge-management',
            label: 'Edge Management API reference',
            route: `/${routeBase('openziti')}/reference/developer/api/edge-management-api-reference`,
            showNavLink: false,
            configuration: {url: 'https://get.openziti.io/spec/management.yml', hideClientButton: true, hideTestRequestButton: true, searchHotKey: 'i'},
        } as ScalarOptions],
        build(BUILD_FLAGS.PLATFORM) && ['@scalar/docusaurus', {
            id: 'platform-api',
            label: 'API reference',
            route: `/${routeBase('platform')}/api-guides/openapi-reference`,
            showNavLink: false,
            configuration: {url: `${docsBase}console-api-spec.yaml`, hideClientButton: true, hideTestRequestButton: true, searchHotKey: 'i'},
        } as ScalarOptions],
        build(BUILD_FLAGS.CUSTOMER_CONNECT) && ['@scalar/docusaurus', {
            id: 'customer-connect-api',
            label: 'API reference',
            route: `/${routeBase('customer-connect')}/api-guides/openapi-reference`,
            showNavLink: false,
            configuration: {url: `${docsBase}customer-connect-api-spec.yaml`, hideClientButton: true, hideTestRequestButton: true, searchHotKey: 'i'},
        } as ScalarOptions],
        build(BUILD_FLAGS.FRONTDOOR) && ['@scalar/docusaurus', {
            id: 'frontdoor-api',
            label: 'API reference',
            route: `/${routeBase('frontdoor')}/reference/api-reference`,
            showNavLink: false,
            configuration: {url: `${docsBase}frontdoor-api-spec.yaml`, hideClientButton: true, hideTestRequestButton: true, searchHotKey: 'i'},
        } as ScalarOptions],
    ].filter(Boolean),
    themeConfig: {
        docs: {
            sidebar: {
                autoCollapseCategories: true,
            },
        },
        netfoundry: {
            // Matched first-to-last by path prefix (see theme DocVersionBanner), so order
            // most-specific first: /maint and /active must precede the root catch-all for Latest.
            versionBanners: [
                {
                    // zrok 1.0 and 1.1 versioned docs
                    pathPrefix: '/docs/zrok/1.',
                    message: `zrok v1 will be deprecated soon. To continue using zrok, you need to migrate to zrok2.`,
                    type: 'warning',
                    links: [
                        { text: 'migrate to zrok2', href: '/docs/zrok/how-tos/migration/migrate-v1-to-v2' },
                    ],
                },
                {
                    pathPrefix: '/docs/openziti/maint',
                    message: `Maintenance LTS (1.6.x) — receives security fixes and critical production defect patches only. See the release policy for more information. For active support, see Active LTS (2.0.x). For the newest features, see Latest.`,
                    type: 'warning',
                    links: [
                        { text: 'release policy', href: 'https://github.com/openziti/ziti/blob/main/RELEASE_POLICY.md' },
                        { text: 'Active LTS (2.0.x)', href: '/docs/openziti/active/intro' },
                        { text: 'Latest', href: '/docs/openziti/intro' },
                    ],
                },
                {
                    pathPrefix: '/docs/openziti/active',
                    message: `This is the Active LTS (2.0.x) release. For the newest features, see Latest.`,
                    type: 'note',
                    links: [
                        { text: 'Latest', href: '/docs/openziti/intro' },
                    ],
                },
                {
                    pathPrefix: '/docs/openziti/',
                    message: `You're viewing the latest docs, which may cover features not yet in a stable release. For production, see Active LTS (2.0.x).`,
                    type: 'info',
                    links: [
                        { text: 'Active LTS (2.0.x)', href: '/docs/openziti/active/intro' },
                    ],
                },
            ],
            resourcesPickerSections: [
                {
                    header: 'Learn & Engage',
                    links: [
                        {
                            label: 'NetFoundry Blog',
                            description: 'Latest news, updates, and insights from NetFoundry.',
                            href: 'https://netfoundry.io/blog/',
                            logoUrl: 'https://raw.githubusercontent.com/netfoundry/branding/refs/heads/main/images/svg/icon/netfoundry-icon-color.svg',
                        },
                        {
                            label: 'OpenZiti Tech Blog',
                            description: 'Technical articles and community updates.',
                            href: 'https://blog.openziti.io/',
                            logoUrl: 'https://netfoundry.io/docs/img/openziti-sm-logo.svg',
                        },
                    ],
                },
                {
                    header: 'Community & Support',
                    links: [
                        {
                            label: 'NetFoundry YouTube',
                            description: 'Video tutorials, demos, and technical deep dives.',
                            href: 'https://www.youtube.com/c/NetFoundry',
                            logoUrl: 'https://raw.githubusercontent.com/netfoundry/branding/refs/heads/main/images/svg/icon/netfoundry-icon-color.svg',
                            badge: 'youtube',
                        },
                        {
                            label: 'OpenZiti YouTube',
                            description: 'OpenZiti community videos and project updates.',
                            href: 'https://www.youtube.com/openziti',
                            logoUrl: 'https://netfoundry.io/docs/img/openziti-sm-logo.svg',
                            badge: 'youtube',
                        },
                        {
                            label: 'OpenZiti Discourse',
                            description: 'Ask questions and connect with the community.',
                            href: 'https://openziti.discourse.group/',
                            iconName: 'discourse',
                        },
                    ],
                },
            ],
            navbarIconLinks: [
                { href: 'https://github.com/openziti/ziti', title: 'GitHub', iconName: 'github', pathPrefixes: ['/docs/openziti'] },
                { href: 'https://github.com/openziti/zrok', title: 'GitHub', iconName: 'github', pathPrefixes: ['/docs/zrok']     },
                { href: 'https://openziti.discourse.group/', title: 'Discourse', iconName: 'discourse' },
            ],
            productPickerColumns: [
                ...unifiedPickerColumns,
                { header: 'AI Gateways', links: [
                    {
                        label: 'LLM Gateway',
                        to: '/docs/llm-gateway/intro',
                        logo: 'https://raw.githubusercontent.com/netfoundry/branding/refs/heads/main/images/svg/icon/netfoundry-icon-color.svg',
                        description: 'OpenAI-compatible proxy for multi-provider LLM routing.',
                    },
                    {
                        label: 'MCP Gateway',
                        to: '/docs/mcp-gateway/intro',
                        logo: 'https://raw.githubusercontent.com/netfoundry/branding/refs/heads/main/images/svg/icon/netfoundry-icon-color.svg',
                        description: 'Secure zero-trust access to MCP tools across distributed systems.',
                    },
                ]},
            ],
        },
        navbar: {
            hideOnScroll: false,
            title: '',
            items: [
                { type: 'custom-productPicker',   position: 'left', label: 'Products' },
                { type: 'custom-versionDropdown',  position: 'left', docsPluginId: 'zrok',     pathPrefix: '/docs/zrok'     },
                { type: 'custom-versionDropdown',  position: 'left', docsPluginId: 'openziti', pathPrefix: '/docs/openziti' },
                { type: 'custom-resourcesPicker', position: 'left' },
                { type: 'custom-iconLinks',        position: 'right' },
            ],
        },
        mermaid: {
            theme: {light: 'neutral', dark: 'forest'},
        },
        prism: {
            theme: prismThemes.github,
            darkTheme: prismThemes.dracula,
        },
        algolia: {
            appId: cfg.algolia.appId,
            apiKey: cfg.algolia.apiKey,
            indexName: cfg.algolia.indexName,
            contextualSearch: true,
            searchParameters: {
                typoTolerance: "min",
                hitsPerPage: 25,
                attributesToRetrieve: ["content", "hierarchy", "url"],
                attributesToHighlight: ["content", "hierarchy"],
                // The index's searchableAttributes are `content` + `unordered(hierarchy.lvlN)`
                // (see algolia-prod-crawler.json). There is no bare `hierarchy` searchable
                // attribute, so restricting to "hierarchy" makes Algolia return 400
                // ("attribute hierarchy is not in searchableAttributes setting"). List the
                // actual searchable sub-attributes instead.
                restrictSearchableAttributes: [
                    "content",
                    "hierarchy.lvl0",
                    "hierarchy.lvl1",
                    "hierarchy.lvl2",
                    "hierarchy.lvl3",
                    "hierarchy.lvl4",
                    "hierarchy.lvl5",
                    "hierarchy.lvl6",
                ]
            },
            searchPagePath: 'search'
        },
        hotjar: {
            applicationId: cfg.hotjar.id
        },
        reo: {
            clientId: cfg.reo.clientId
        },
    } satisfies Preset.ThemeConfig,
    presets: [],
};

export default config;
