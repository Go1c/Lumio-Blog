import type { SiteConfig } from '@opennote/core';
import { describe, expect, it } from 'vitest';
import { languageNavigation } from './language-nav.js';

function parseAlternates(html: string): Record<string, string> {
  return Object.fromEntries(
    [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(
      (match) => [match[1]!, match[2]!],
    ),
  );
}

const basePaths = { vault: '/vault', out: '/out', db: '/db.sqlite' };
const baseAuthor = { name: 'Lumio' };

function usConfig(activeLocale: string): SiteConfig {
  return {
    activeLocale,
    site: {
      title: 'Lumio Games Tech Blog',
      url: 'https://blog.lumio.games',
      language: activeLocale === 'zh' ? 'zh' : activeLocale,
    },
    author: baseAuthor,
    paths: basePaths,
    docs: { url: 'https://wiki.lumio.games' },
    i18n: {
      default_locale: 'en',
      browser_redirect: 'auto',
      locales: {
        en: { label: 'English', html_lang: 'en', og_locale: 'en_US', path_prefix: '', content_lang: 'en', x_default: true },
        ja: { label: '日本語', html_lang: 'ja', og_locale: 'ja_JP', path_prefix: '/ja', content_lang: 'ja' },
        ko: { label: '한국어', html_lang: 'ko', og_locale: 'ko_KR', path_prefix: '/ko', content_lang: 'ko' },
        zh: { label: '简体中文', html_lang: 'zh', og_locale: 'zh_CN', path_prefix: '/zh', content_lang: 'zh-CN' },
        'zh-CN': {
          label: '简体中文（中国大陆）',
          show_in_switcher: false,
          html_lang: 'zh-CN',
          og_locale: 'zh_CN',
          path_prefix: '',
          content_lang: 'zh-CN',
          external_origin: 'https://blog.lumiogames.cn',
          external_docs_origin: 'https://wiki.lumiogames.cn',
        },
      },
    },
  };
}

function cnConfig(localeOrder: 'standard' | 'cn-first' = 'standard'): SiteConfig {
  const locales: NonNullable<SiteConfig['i18n']>['locales'] =
    localeOrder === 'cn-first'
      ? {
          'zh-CN': { label: '简体中文', html_lang: 'zh-CN', og_locale: 'zh_CN', path_prefix: '', content_lang: 'zh-CN' },
          zh: {
            label: '中文',
            show_in_switcher: false,
            html_lang: 'zh',
            og_locale: 'zh_CN',
            path_prefix: '/zh',
            content_lang: 'zh-CN',
            external_origin: 'https://blog.lumio.games',
            external_docs_origin: 'https://wiki.lumio.games',
          },
          ko: {
            label: '한국어',
            html_lang: 'ko',
            og_locale: 'ko_KR',
            path_prefix: '/ko',
            content_lang: 'ko',
            external_origin: 'https://blog.lumio.games',
            external_docs_origin: 'https://wiki.lumio.games',
          },
          ja: {
            label: '日本語',
            html_lang: 'ja',
            og_locale: 'ja_JP',
            path_prefix: '/ja',
            content_lang: 'ja',
            external_origin: 'https://blog.lumio.games',
            external_docs_origin: 'https://wiki.lumio.games',
          },
          en: {
            label: 'English',
            html_lang: 'en',
            og_locale: 'en_US',
            path_prefix: '',
            content_lang: 'en',
            external_origin: 'https://blog.lumio.games',
            external_docs_origin: 'https://wiki.lumio.games',
            x_default: true,
          },
        }
      : {
          en: {
            label: 'English',
            html_lang: 'en',
            og_locale: 'en_US',
            path_prefix: '',
            content_lang: 'en',
            external_origin: 'https://blog.lumio.games',
            external_docs_origin: 'https://wiki.lumio.games',
            x_default: true,
          },
          ja: {
            label: '日本語',
            html_lang: 'ja',
            og_locale: 'ja_JP',
            path_prefix: '/ja',
            content_lang: 'ja',
            external_origin: 'https://blog.lumio.games',
            external_docs_origin: 'https://wiki.lumio.games',
          },
          ko: {
            label: '한국어',
            html_lang: 'ko',
            og_locale: 'ko_KR',
            path_prefix: '/ko',
            content_lang: 'ko',
            external_origin: 'https://blog.lumio.games',
            external_docs_origin: 'https://wiki.lumio.games',
          },
          zh: {
            label: '中文',
            show_in_switcher: false,
            html_lang: 'zh',
            og_locale: 'zh_CN',
            path_prefix: '/zh',
            content_lang: 'zh-CN',
            external_origin: 'https://blog.lumio.games',
            external_docs_origin: 'https://wiki.lumio.games',
          },
          'zh-CN': { label: '简体中文', html_lang: 'zh-CN', og_locale: 'zh_CN', path_prefix: '', content_lang: 'zh-CN' },
        };

  return {
    activeLocale: 'zh-CN',
    site: {
      title: 'Lumio Games 技术博客',
      url: 'https://blog.lumiogames.cn',
      language: 'zh-CN',
    },
    author: baseAuthor,
    paths: basePaths,
    docs: { url: 'https://wiki.lumiogames.cn' },
    i18n: {
      default_locale: 'zh-CN',
      browser_redirect: 'off',
      locales,
    },
  };
}

describe('languageNavigation hreflang x-default consistency', () => {
  it('points x-default uniformly to the English URL across all variants when an English post exists (same or different slugs)', () => {
    const urls = {
      en: 'https://blog.lumio.games/posts/lgui-launch-en.html',
      ja: 'https://blog.lumio.games/ja/posts/lgui-launch-ja.html',
      ko: 'https://blog.lumio.games/ko/posts/lgui-launch-ko.html',
      zh: 'https://blog.lumio.games/zh/posts/lgui-launch.html',
      'zh-CN': 'https://blog.lumiogames.cn/posts/lgui-launch.html',
    };

    const renders = [
      languageNavigation(usConfig('en'), urls, urls.en),
      languageNavigation(usConfig('ja'), urls, urls.ja),
      languageNavigation(usConfig('ko'), urls, urls.ko),
      languageNavigation(usConfig('zh'), urls, urls.zh),
      languageNavigation(cnConfig('standard'), urls, urls['zh-CN']),
      languageNavigation(cnConfig('cn-first'), urls, urls['zh-CN']),
    ];

    for (const nav of renders) {
      expect(parseAlternates(nav.alternates)).toEqual({
        ...urls,
        'x-default': 'https://blog.lumio.games/posts/lgui-launch-en.html',
      });
    }
  });

  it('points x-default uniformly to blog.lumiogames.cn for Chinese-only articles across both domains', () => {
    const urls = {
      zh: 'https://blog.lumio.games/zh/posts/lgui-launch.html',
      'zh-CN': 'https://blog.lumiogames.cn/posts/lgui-launch.html',
    };

    const usZh = languageNavigation(usConfig('zh'), urls, urls.zh);
    const cnZh = languageNavigation(cnConfig('standard'), urls, urls['zh-CN']);
    const cnReversed = languageNavigation(cnConfig('cn-first'), urls, urls['zh-CN']);

    const expected = {
      zh: 'https://blog.lumio.games/zh/posts/lgui-launch.html',
      'zh-CN': 'https://blog.lumiogames.cn/posts/lgui-launch.html',
      'x-default': 'https://blog.lumiogames.cn/posts/lgui-launch.html',
    };
    expect(parseAlternates(usZh.alternates)).toEqual(expected);
    expect(parseAlternates(cnZh.alternates)).toEqual(expected);
    expect(parseAlternates(cnReversed.alternates)).toEqual(expected);
  });

  it('keeps wiki docs consistent for both bilingual and Chinese-only dual-domain pages', () => {
    const bilingualDoc = {
      en: 'https://wiki.lumio.games/docs/publishing.html',
      zh: 'https://wiki.lumio.games/zh/docs/publishing-zh.html',
      'zh-CN': 'https://wiki.lumiogames.cn/docs/publishing-zh.html',
    };
    for (const nav of [
      languageNavigation(usConfig('en'), bilingualDoc, bilingualDoc.en),
      languageNavigation(usConfig('zh'), bilingualDoc, bilingualDoc.zh),
      languageNavigation(cnConfig(), bilingualDoc, bilingualDoc['zh-CN']),
    ]) {
      expect(parseAlternates(nav.alternates)['x-default']).toBe(
        'https://wiki.lumio.games/docs/publishing.html',
      );
    }

    const cnOnlyDoc = {
      zh: 'https://wiki.lumio.games/zh/docs/wechat-minigame.html',
      'zh-CN': 'https://wiki.lumiogames.cn/docs/wechat-minigame.html',
    };
    for (const nav of [
      languageNavigation(usConfig('zh'), cnOnlyDoc, cnOnlyDoc.zh),
      languageNavigation(cnConfig(), cnOnlyDoc, cnOnlyDoc['zh-CN']),
    ]) {
      expect(parseAlternates(nav.alternates)).toEqual({
        zh: 'https://wiki.lumio.games/zh/docs/wechat-minigame.html',
        'zh-CN': 'https://wiki.lumiogames.cn/docs/wechat-minigame.html',
        'x-default': 'https://wiki.lumiogames.cn/docs/wechat-minigame.html',
      });
    }
  });

  it('picks a deterministic shared x-default for non-EN non-ZH multi-language pairs (e.g. ja + ko)', () => {
    const urls = {
      ja: 'https://blog.lumio.games/ja/posts/regional.html',
      ko: 'https://blog.lumio.games/ko/posts/regional.html',
    };
    const jaNav = languageNavigation(usConfig('ja'), urls, urls.ja);
    const koNav = languageNavigation(usConfig('ko'), urls, urls.ko);
    expect(parseAlternates(jaNav.alternates)['x-default']).toBe(urls.ja);
    expect(parseAlternates(koNav.alternates)['x-default']).toBe(urls.ja);
  });

  it('handles single-domain i18n configurations without regressions', () => {
    const singleDomainEnZh: SiteConfig = {
      activeLocale: 'zh',
      site: { title: 'Single Domain', url: 'https://blog.lumio.games', language: 'zh' },
      author: baseAuthor,
      paths: basePaths,
      i18n: {
        default_locale: 'en',
        locales: {
          en: { label: 'English', html_lang: 'en', og_locale: 'en_US', path_prefix: '', content_lang: 'en', x_default: true },
          zh: { label: '中文', html_lang: 'zh', og_locale: 'zh_CN', path_prefix: '/zh', content_lang: 'zh-CN' },
        },
      },
    };
    const zhOnly = { zh: 'https://blog.lumio.games/zh/posts/solo-zh.html' };
    expect(parseAlternates(languageNavigation(singleDomainEnZh, zhOnly, zhOnly.zh).alternates)).toEqual({
      zh: 'https://blog.lumio.games/zh/posts/solo-zh.html',
      'x-default': 'https://blog.lumio.games/zh/posts/solo-zh.html',
    });

    const singleDomainCn: SiteConfig = {
      activeLocale: 'zh-CN',
      site: { title: 'CN Only', url: 'https://blog.lumiogames.cn', language: 'zh-CN' },
      author: baseAuthor,
      paths: basePaths,
      i18n: {
        default_locale: 'zh-CN',
        locales: {
          'zh-CN': { label: '简体中文', html_lang: 'zh-CN', og_locale: 'zh_CN', path_prefix: '', content_lang: 'zh-CN' },
        },
      },
    };
    const cnOnly = { 'zh-CN': 'https://blog.lumiogames.cn/posts/solo-cn.html' };
    expect(parseAlternates(languageNavigation(singleDomainCn, cnOnly, cnOnly['zh-CN']).alternates)).toEqual({
      'zh-CN': 'https://blog.lumiogames.cn/posts/solo-cn.html',
      'x-default': 'https://blog.lumiogames.cn/posts/solo-cn.html',
    });
  });

  it('emits no alternates when verifiedUrls is empty (e.g. unlisted posts)', () => {
    const nav = languageNavigation(usConfig('zh'), {}, 'https://blog.lumio.games/zh/posts/unlisted.html');
    expect(nav.alternates).toBe('');
  });
});
