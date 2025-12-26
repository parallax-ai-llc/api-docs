import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  apiSidebar: [
    {
      type: 'doc',
      id: 'intro',
    },
    {
      type: 'doc',
      id: 'authentication',
    },
    {
      type: 'doc',
      id: 'rate-limits',
    },
    {
      type: 'doc',
      id: 'errors',
    },
    {
      type: 'category',
      label: 'API Reference',
      collapsed: false,
      items: [
        {
          type: 'doc',
          id: 'api/chat',
        },
        {
          type: 'doc',
          id: 'api/images',
        },
        {
          type: 'doc',
          id: 'api/video',
        },
        {
          type: 'doc',
          id: 'api/audio',
        },
        {
          type: 'doc',
          id: 'api/storage',
        },
        {
          type: 'doc',
          id: 'api/workflow',
        },
      ],
    },
    // TODO: SDK 패키지 배포 후 주석 해제
    // {
    //   type: 'category',
    //   label: 'SDKs & Libraries',
    //   items: [
    //     {
    //       type: 'doc',
    //       id: 'sdks/javascript',
    //       label: 'JavaScript / TypeScript',
    //     },
    //     {
    //       type: 'doc',
    //       id: 'sdks/python',
    //       label: 'Python',
    //     },
    //   ],
    // },
  ],
};

export default sidebars;
