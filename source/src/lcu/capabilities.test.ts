import { afterEach, expect, test } from 'vitest';
import { dodgeAvailable } from '../plugins/dodge';
import { endpointName, endpoints, loadEndpoints, supports } from './capabilities';

afterEach(() => void (endpoints.value = null));

test('endpointName follows the function names from /help', () => {
  expect(endpointName('POST', '/lol-yourshop/v1/offers/{id}/reveal')).toBe('PostLolYourshopV1OffersByIdReveal');
  expect(endpointName('PUT', '/lol-cosmetics/v1/favorites/tft/{cosmeticType}/{contentId}')).toBe('PutLolCosmeticsV1FavoritesTftByCosmeticTypeByContentId');
  expect(endpointName('GET', '/lol-champ-select/v1/session?x=1')).toBe('GetLolChampSelectV1Session');
});

test('without a list everything counts as present; with a list, only what the client has (dodge disappears without the invoke)', async () => {
  expect(supports('POST', '/any/thing')).toBe(true);
  expect(dodgeAvailable()).toBe(true);
  await loadEndpoints(async () => new Response(JSON.stringify({ functions: { PostLolTftTrovesV1Roll: '', GetLolChampSelectV1Session: '' } }), { status: 200 }));
  expect(supports('POST', '/lol-tft-troves/v1/roll')).toBe(true);
  expect(supports('POST', '/lol-tft-troves/v2/roll')).toBe(false);
  expect(dodgeAvailable()).toBe(false);
});
