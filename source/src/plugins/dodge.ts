import { supports } from '../lcu/capabilities';
import { request } from '../lcu/request';

export const DODGE_PATH = `/lol-login/v1/session/invoke?destination=lcdsServiceProxy&method=call&args=${encodeURIComponent(JSON.stringify(['', 'teambuilder-draft', 'quitV2', '']))}`;

export const dodge = () => request('POST', DODGE_PATH);

export const dodgeAvailable = () => supports('POST', '/lol-login/v1/session/invoke');
