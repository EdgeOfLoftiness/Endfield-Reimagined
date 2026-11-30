import { expect, test } from 'vitest';
import { needsSkins, parseGallery, parseNav, parsePage } from './featured';

test('tabs: home screen pages and embedded sites; one without a title is left out', () => {
  const nav = {
    data: [
      { title: 'True Damage', action: { type: 'lc_home_tab', payload: { tabId: 'td' } } },
      { title: 'Hall', navigationItemID: 'hall-1', action: { type: 'iframed', payload: { url: 'https://x' } } },
      { title: '', action: { type: 'lc_home_tab', payload: { tabId: 'empty' } } },
    ],
  };
  expect(parseNav(nav)).toEqual([
    { id: 'td', title: 'True Damage', kind: 'page' },
    { id: 'https://x', title: 'Hall', kind: 'embed', url: 'https://x', frameId: 'hall-1' },
  ]);
  expect(parseNav(null)).toEqual([]);
});

test('gallery: items with an image become slides, without the * in the title; one without an image is left out', () => {
  const img = (url: string) => ({ type: 'image', url });
  const page = {
    blades: [
      { type: 'leagueClientMastheadContentBlock' },
      {
        type: 'mediaGallery',
        items: [
          { mediaGalleryItemID: 'a', header: { title: '*Akali', links: [{ title: 'x' }] } },
          { mediaGalleryItemID: 'y', header: { title: '*Yasuo', links: [{ media: img('/y.png'), action: { type: 'lc_store_paw' } }] } },
          { mediaGalleryItemID: 's', header: { title: 'Senna', links: [{ title: 'no action' }, { media: img('/s.jpg') }] } },
        ],
      },
    ],
  };
  expect(parseGallery(page)).toEqual([
    { id: 'y', title: 'Yasuo', image: '/y.png', store: true },
    { id: 's', title: 'Senna', image: '/s.jpg', store: false },
  ]);
  expect(parseGallery(null)).toEqual([]);
});

test("embedded tabs (Riot site) get the address in the client's language; http is left out", () => {
  const nav = {
    data: [
      { title: 'Worlds', action: { type: 'iframed', payload: { url: 'https://embed.rgpub.io/x/{LOCALE}/' } } },
      { title: 'Hall', action: { type: 'iframed', payload: { url: 'https://embed.rgpub.io/y/{locale}/' } } },
      { title: 'Bad', action: { type: 'iframed', payload: { url: 'http://example/' } } },
    ],
  };
  expect(parseNav(nav, 'en_US')).toEqual([
    { id: 'https://embed.rgpub.io/x/{LOCALE}/', title: 'Worlds', kind: 'embed', url: 'https://embed.rgpub.io/x/en-US/', frameId: 'https://embed.rgpub.io/x/{LOCALE}/' },
    { id: 'https://embed.rgpub.io/y/{locale}/', title: 'Hall', kind: 'embed', url: 'https://embed.rgpub.io/y/en-us/', frameId: 'https://embed.rgpub.io/y/{locale}/' },
  ]);
});

test("masthead: video, titles, description without HTML and buttons (external, event and a client action we don't know)", () => {
  const page = {
    blades: [
      {
        type: 'leagueClientMastheadContentBlock',
        backdrop: { background: { type: 'video', sources: [{ src: 'https://v/x.webm', type: 'video/webm' }], thumbnail: { url: 'https://i/x.png' } } },
        header: {
          supertitle: 'Game mode',
          title: 'ARAM: Chaos',
          subtitle: 'Road to stardom',
          description: { body: '<p>A <b>new</b> season</p>' },
          links: [{ title: 'Watch', action: { type: 'weblink', payload: { url: 'https://youtube.com/x' } } }, { title: 'Strange', action: { type: 'lc_something', payload: { itemId: '7' } } }, { title: 'No type', action: {} }],
        },
      },
      { type: 'leagueClientTabContent', footerLinks: [{ title: 'View track', action: { type: 'lc_event_shop' } }] },
    ],
  };
  expect(parsePage(page)).toEqual({
    slides: [],
    masthead: {
      supertitle: 'Game mode',
      title: 'ARAM: Chaos',
      subtitle: 'Road to stardom',
      description: 'A new season',
      image: 'https://i/x.png',
      video: 'https://v/x.webm',
      logo: null,
      links: [
        { title: 'Watch', kind: 'web', url: 'https://youtube.com/x' },
        { title: 'Strange', kind: 'client', type: 'lc_something', payload: { itemId: '7' } },
        { title: 'View track', kind: 'events' },
      ],
    },
  });
});

test('metagame masthead: header logo and a button that opens a site in a frame (https only)', () => {
  const page = {
    blades: [
      {
        type: 'leagueClientMastheadContentBlock',
        backdrop: { background: { type: 'image', url: 'https://i/background.png' } },
        header: {
          media: { type: 'image', url: 'https://i/logo.png' },
          subtitle: 'Make your picks',
          links: [
            { title: 'Picks open<br>October 31', action: { type: 'open_iframe', payload: { iframeId: 'picks_fred', url: 'https://picks.example/en-US/' } } },
            { title: 'Insecure', action: { type: 'open_iframe', payload: { url: 'http://picks.example/' } } },
          ],
        },
      },
    ],
  };
  expect(parsePage(page).masthead).toEqual({
    supertitle: '',
    title: '',
    subtitle: 'Make your picks',
    description: '',
    image: 'https://i/background.png',
    video: null,
    logo: 'https://i/logo.png',
    links: [{ title: 'Picks open October 31', kind: 'iframe', url: 'https://picks.example/en-US/', frameId: 'picks_fred' }],
  });
});

test('skin gallery ("skin" template): no image in the CMS, art and name come from skins.json by itemId', () => {
  const paw = (itemId: string) => ({ title: '*Heart Fred', action: { type: 'lc_store_paw', payload: { inventoryType: 'CHAMPION_SKIN', itemId } } });
  const page = {
    blades: [
      { type: 'mediaGallery', items: [
        { mediaGalleryItemID: 'a', header: { title: '*Heart Fred', links: [paw('1001')] } },
        { mediaGalleryItemID: 'b', header: { title: '*Heart Zack', links: [paw('2002')] } },
        { mediaGalleryItemID: 'c', header: { title: 'Vanished', links: [paw('9999')] } },
      ] },
    ],
  };
  expect(needsSkins(page)).toBe(true);
  expect(needsSkins({ blades: [{ type: 'mediaGallery', items: [{ header: { links: [{ media: { type: 'image', url: '/x.png' } }] } }] }] })).toBe(false);
  expect(parsePage(page).slides).toEqual([]);
  const skins = { '1001': { name: 'Fred Steel Heart', uncenteredSplashPath: '/s/1001.jpg' }, '2002': { uncenteredSplashPath: '/s/2002.jpg' } };
  expect(parsePage(page, skins).slides).toEqual([
    { id: 'a', title: 'Fred Steel Heart', image: '/s/1001.jpg', store: true },
    { id: 'b', title: 'Heart Zack', image: '/s/2002.jpg', store: true },
  ]);
});

test('Riot buttons with a screen of our own: Sanctum with its banner, other loot pages, store deeplink and Play', () => {
  const link = (title: string, type: string, payload: object = {}) => ({ title, action: { type, payload } });
  const page = {
    blades: [
      {
        type: 'leagueClientMastheadContentBlock',
        header: {
          title: 'K/DA Akali',
          links: [
            link('Enter the Sanctum', 'lc_loot', { page: 'moon-skin', selectedLootId: 'banner-akali' }),
            link('Sanctum', 'lc_loot', { page: 'moon-skin' }),
            link('Crafting', 'lc_loot', { page: 'crafting' }),
            link('Go to Store', 'store_deeplink', { items: [], page: 'featured' }),
            link('Play', 'lc_open_lobby'),
          ],
        },
      },
    ],
  };
  expect(parsePage(page).masthead!.links).toEqual([
    { title: 'Enter the Sanctum', kind: 'loot', tab: 'sanctum', bannerId: 'banner-akali' },
    { title: 'Sanctum', kind: 'loot', tab: 'sanctum', bannerId: null },
    { title: 'Crafting', kind: 'loot', tab: 'craft', bannerId: null },
    { title: 'Go to Store', kind: 'store' },
    { title: 'Play', kind: 'play' },
  ]);
});
