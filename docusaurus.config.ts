import { themes as prismThemes } from 'prism-react-renderer';
import type { Config } from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'Parallax AI API',
  tagline: 'Build powerful AI applications with our comprehensive API',
  favicon: 'img/favicon.ico',

  future: {
    v4: true,
  },

  url: 'https://docs.parallax.kr',
  baseUrl: '/',

  organizationName: 'parallax-ai-llc',
  projectName: 'api-docs',

  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',

  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'ko'],
    localeConfigs: {
      en: {
        label: 'English',
        htmlLang: 'en-US',
      },
      ko: {
        label: '한국어',
        htmlLang: 'ko-KR',
      },
    },
  },

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
          editUrl: 'https://github.com/parallax-ai-llc/api-docs/tree/main/',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: 'img/parallax-social-card.png',
    colorMode: {
      defaultMode: 'dark',
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'Parallax AI',
      logo: {
        alt: 'Parallax AI Logo',
        src: 'img/logo.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'apiSidebar',
          position: 'left',
          label: 'API Reference',
        },
        {
          type: 'localeDropdown',
          position: 'right',
        },
        {
          href: 'https://parallax.kr',
          label: 'Parallax AI',
          position: 'right',
        },
        {
          href: 'https://github.com/parallax-ai-llc/api-docs',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Documentation',
          items: [
            {
              label: 'Getting Started',
              to: '/',
            },
            {
              label: 'Authentication',
              to: '/authentication',
            },
            {
              label: 'API Reference',
              to: '/api/chat',
            },
          ],
        },
        {
          title: 'API',
          items: [
            {
              label: 'Chat',
              to: '/api/chat',
            },
            {
              label: 'Images',
              to: '/api/images',
            },
            {
              label: 'Video',
              to: '/api/video',
            },
          ],
        },
        {
          title: 'More',
          items: [
            {
              label: 'Parallax AI',
              href: 'https://parallax.kr',
            },
            {
              label: 'Support',
              href: 'mailto:support@parallax.kr',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Parallax AI. All rights reserved.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'json', 'python', 'javascript', 'typescript'],
    },
    algolia: undefined, // Add Algolia search config later if needed
  } satisfies Preset.ThemeConfig,
};

export default config;
