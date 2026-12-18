import { humiteContent } from '#humite-content';

type BrandLogo = {
  src: string;
  darkSrc?: string;
  width: number;
  height: number;
  format?: 'wide-wordmark' | 'wide-symbol' | 'overlap-symbol';
};

type HomeBrand = {
  name: string;
  logo: BrandLogo;
  showName?: boolean;
  colorful?: boolean;
};

// Use one lockup per brand; viewBoxes are trimmed to the artwork for consistent sizing.
export const homeBrands: HomeBrand[] = [
  {
    name: '阿里云',
    logo: { src: '/brand/ecosystem/alibaba-cloud-wordmark.svg', width: 644, height: 72, format: 'wide-wordmark' },
  },
  {
    name: 'Google Cloud',
    colorful: true,
    logo: { src: '/brand/ecosystem/google-cloud.svg', width: 178, height: 30, format: 'wide-wordmark' },
  },
  {
    name: 'Google Colab',
    colorful: true,
    logo: { src: '/brand/ecosystem/google-colab.webp', width: 96, height: 96 },
    showName: true,
  },
  {
    name: 'Gemini',
    colorful: true,
    logo: { src: '/brand/ecosystem/gemini.svg', width: 24, height: 24 },
    showName: true,
  },
  {
    name: 'DeepSeek',
    colorful: true,
    logo: { src: '/brand/ecosystem/deepseek.svg', width: 1810, height: 384 },
  },
  {
    name: 'Vercel',
    logo: { src: '/brand/ecosystem/vercel.svg', width: 283, height: 64 },
  },
  {
    name: 'Apple',
    logo: { src: '/brand/ecosystem/apple.svg', width: 2424, height: 830 },
  },
  {
    name: 'GitHub',
    logo: { src: '/brand/ecosystem/github.svg', width: 106, height: 25 },
  },
  {
    name: '飞牛',
    colorful: true,
    logo: { src: '/brand/ecosystem/fnos.webp', width: 149, height: 115 },
    showName: true,
  },
  {
    name: '飞书',
    colorful: true,
    logo: { src: '/brand/ecosystem/feishu.webp', width: 160, height: 127, format: 'overlap-symbol' },
    showName: true,
  },
  {
    name: 'TikTok',
    colorful: true,
    logo: { src: '/brand/ecosystem/tiktok.svg', width: 119, height: 30 },
  },
  {
    name: '支付宝',
    colorful: true,
    logo: { src: '/brand/ecosystem/alipay.svg', width: 856, height: 301 },
  },
  {
    name: '微信支付',
    colorful: true,
    logo: { src: '/brand/ecosystem/wechat-pay.svg', width: 1230, height: 1025 },
    showName: true,
  },
  {
    name: 'Mastercard',
    colorful: true,
    logo: { src: '/brand/ecosystem/mastercard.svg', width: 466, height: 289, format: 'overlap-symbol' },
    showName: true,
  },
  {
    name: '桐谷霁屿',
    logo: { src: '/brand/ecosystem/tongujiyu.png', width: 1280, height: 1280, format: 'wide-symbol' },
    showName: true,
  },
  {
    name: '林汐智觉',
    logo: {
      src: '/brand/ecosystem/linxi-cognitive-tech.svg',
      darkSrc: '/brand/ecosystem/linxi-cognitive-tech-white.svg',
      width: 372,
      height: 432,
    },
    showName: true,
  },
  {
    name: '集米荟',
    colorful: true,
    logo: { src: '/brand/ecosystem/jimihui.svg', width: 682, height: 682 },
    showName: true,
  },
  {
    name: '集数财务',
    colorful: true,
    logo: { src: '/brand/ecosystem/jishu-financial.svg', width: 380, height: 286 },
    showName: true,
  },
];

export const homeIntro = humiteContent?.intro ?? null;
