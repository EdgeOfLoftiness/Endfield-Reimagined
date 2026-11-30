export interface GameSlider {
  min: number;
  max: (v: number) => number;
  step: number;
  text: (v: number) => string;
}

export interface GameSettingInfo {
  name?: string;
  desc?: string;
  options?: Array<[number, string]>;
  slider?: GameSlider;
}

const pct = (v: number) => `${Math.round(v * 100)}%`;
const per100 = (v: number) => String(Math.round(v * 100));
const unit = (text: (v: number) => string): GameSlider => ({ min: 0, max: (v: number) => Math.max(1, Math.ceil(v * 100 - 1e-6) / 100), step: 0.01, text });
const mousePct = (v: number) => {
  let n = Math.max(0, Math.floor(((v - 1) / 19) * 99 + 1));
  while (n % 5) n++;
  return `${Math.min(100, n)}%`;
};

const DEFS: Record<string, GameSettingInfo> = {
  AutoAcquireTarget: { desc: 'Your champion attacks enemies that come into range while you stand still.' },
  ClampCastTargetLocationWithinMaxRange: { desc: 'Aiming a ground-targeted spell past its range casts it at max range instead of walking you closer.' },
  CursorOverride: { name: 'Legacy cursor', desc: 'Uses the old League cursor; it ignores Cursor size.' },
  CursorScale: { desc: 'Size of the mouse cursor in game.' },
  EnableAudio: { desc: 'Turning it off silences the game completely (may improve performance).' },
  EnableTargetedAttackMove: { name: 'Attack move on cursor', desc: 'Attack move picks the target closest to your cursor instead of the closest to your champion.' },
  GameMouseSpeed: { desc: 'Pointer speed inside the game only; Windows is not affected.', slider: { min: 1, max: () => 20, step: 1, text: mousePct } },
  HideEyeCandy: { desc: 'Hides purely decorative map details to reduce clutter.' },
  OSXMouseAcceleration: { desc: 'Only has an effect on macOS.' },
  PredictMovement: { name: "Movement prediction", desc: "Smooths your champion's movement when the connection is unstable." },
  RecommendJunglePaths: { desc: 'Suggests a jungle route on the minimap at the start of the game.' },
  RelativeTeamColors: { desc: 'Your team is always blue and the enemy always red, whatever side you play on.' },
  ShowCursorLocator: { desc: 'Highlights the cursor so it is easier to find on screen.' },
  ShowGodray: { name: 'Highlight on camera center', desc: 'Your champion glows briefly when you center the camera on it.' },
  ShowTurretRangeIndicators: { desc: 'Draws enemy turret range when you get close to one.' },
  SnapCameraOnRespawn: { desc: 'Centers the camera on your champion when you respawn.' },
  TargetChampionsOnlyAsToggle: { desc: 'The «target champions only» key switches on and off instead of being held.' },
  ThemeMusic: { name: "Summoner's Rift music", desc: "Soundtrack on Summoner's Rift: the current one or the classic from before 2015.", options: [[0, "Updated"], [1, "Classic"]] },
  WaitForVerticalSync: { desc: 'Matches frames to the monitor to avoid tearing; adds a little input delay.' },
  WindowMode: { desc: 'Borderless lets you switch to other windows quickly.' },

  AutoDisplayTarget: { name: 'Target frame on attack', desc: 'Shows the portrait and stats of whatever you attack at the top of the screen.' },
  CameraLockMode: {
    name: 'Locked camera position',
    desc: 'Per-side: shifted toward the enemy. Fixed: champion dead center. Semi-locked: the camera can drift while you stay on screen.',
    options: [[0, 'Per-side'], [1, 'Fixed'], [2, 'Semi-locked']],
  },
  ChatChannelVisibility: {
    desc: 'Premade: only your party. Team: party and allies. Everyone: also the enemy (/all).',
    options: [[0, 'Premade'], [1, 'Team'], [2, 'Everyone']],
  },
  ChatScale: { desc: 'Size of the in-game chat box.' },
  DisableHudSpellClick: { desc: 'Clicking ability icons on the HUD no longer casts them.' },
  DrawHealthBars: { desc: 'Health bars above champions and units.' },
  EmotePopupUIDisplayMode: { name: 'Emote bubble', desc: 'Bubble at the top left when someone plays an emote.', options: [[0, 'On'], [1, 'Mute sound'], [2, 'Off']] },
  EmoteSize: { desc: 'Size of emotes above champions and in the bubble.', options: [[0, 'Normal'], [1, 'Small']] },
  EnableLineMissileVis: { name: 'Line missile display', desc: 'Outlines straight-line skillshots while they fly.' },
  EternalsMilestoneDisplayMode: { name: 'Eternals milestones', desc: 'Whose Eternals milestone announcements appear.', options: [[0, 'All'], [1, 'Self + team'], [2, 'None']] },
  FlashScreenWhenDamaged: { desc: 'The edges of the screen flash when you take damage.' },
  FlashScreenWhenStunned: { desc: 'The screen flashes when you are stunned, rooted or otherwise lose control.' },
  FlipMiniMap: { name: 'Minimap on the left', desc: 'Moves the minimap to the bottom left corner.' },
  GlobalScale: { desc: 'Size of the whole in-game interface.', slider: unit(per100) },
  HideEnemySummonerEmotes: { desc: 'Enemy emotes are not shown or heard.' },
  HidePlayerNames: { desc: "Hides other players' names in game." },
  HideReciprocityFist: { desc: 'Hides the fist-bump reactions other players send.' },
  KeyboardScrollSpeed: { desc: 'How fast the camera moves with the arrow keys.', slider: unit(pct) },
  MapScrollSpeed: { desc: 'How fast the camera moves when the mouse touches the screen edge.', slider: unit(pct) },
  MiddleClickDragScrollEnabled: { desc: 'Hold the mouse wheel and drag to move the camera.' },
  MinimapEnableAllTimers: { desc: 'Shows every available timer on the minimap.' },
  MinimapMoveSelf: { desc: 'Clicking the minimap walks your champion there.' },
  MinimapScale: { desc: 'Size of the minimap.', slider: unit(per100) },
  MirroredScoreboard: { desc: 'Mirrors the scoreboard layout so both teams face each other.' },
  'Movement Mode': {
    name: 'Movement controls',
    desc: 'Right-click to move (classic) or WASD keys. WASD only works in the modes where Riot enables it.',
    options: [[0, 'Point & click'], [1, 'Keyboard (WASD)']],
  },
  NumericCooldownFormat: {
    name: 'Ability cooldown display',
    desc: 'How cooldowns are written on abilities and spells. None: only the radial timer. Seconds: 87. Min + sec: 1:27. Minutes: whole minutes only.',
    options: [[0, 'None'], [1, 'Seconds'], [2, 'Min + sec'], [3, 'Minutes']],
  },
  ObjectiveVoteScale: { desc: 'Size of the objective planning panel.', slider: unit(per100) },
  ScrollSmoothingEnabled: { desc: 'The camera glides instead of moving in steps.' },
  ShowAllChannelChat: { desc: 'Shows /all messages from the enemy team.' },
  ShowAlliedChat: { desc: 'Shows messages from your team.' },
  ShowAttackRadius: { desc: 'Draws your basic attack range while you aim an attack.' },
  ShowNeutralCamps: { desc: 'Marks jungle camps on the minimap.' },
  ShowOffScreenPointsOfInterest: { desc: 'Arrows at the screen edge point to pings and events out of view.' },
  ShowSpellCosts: { desc: 'Mana or energy cost under each ability.' },
  ShowSpellRecommendations: { desc: 'Highlights which ability to level up next.' },
  ShowSummonerNames: { name: "Names above health bars", desc: "Text shown above every champion's health bar.", options: [[0, "None"], [1, "Player name"], [2, "Champion"]] },
  ShowSummonerNamesInScoreboard: { name: 'Player names on scoreboard', desc: 'Shows player names on the scoreboard next to the champions.' },
  ShowTeamFramesOnLeft: { desc: 'Teammate portraits on the left side of the screen.' },
  ShowTimestamps: { desc: 'Adds the game time to each chat message.' },
  SmartCastOnKeyRelease: { desc: 'Quick cast fires when you release the key, so you can aim while holding it.' },
  SmartCastWithIndicator_CastWhenNewSpellSelected: { desc: 'While aiming one ability, pressing another casts the first one.' },

  LossOfControlEnabled: { desc: 'Shows the crowd control you are under and how long it lasts.' },
  ShowSlows: { desc: 'Slows also appear in the loss of control alert.' },
  EnableHUDAnimations: { desc: 'Animated interface effects; turning them off saves a little performance.' },
  ShowVoiceChatHalos: { desc: 'Marks teammates who are talking in voice chat.' },
  ShowVoicePanelWithScoreboard: { desc: 'Shows the voice chat panel when you open the scoreboard.' },

  MasterVolume: { desc: 'Overall game volume.' },
  MusicVolume: { desc: 'Map and event music.' },
  AnnouncerVolume: { desc: 'The voice that announces kills and objectives.' },
  SfxVolume: { desc: 'Abilities, attacks, items and other effects.' },
  VoiceVolume: { desc: 'Champion voice lines.' },
  PingsVolume: { desc: 'Ping sounds from you and your team.' },
  NotificationsVolume: { desc: 'Interface alerts and notifications.' },
  AmbienceVolume: { desc: 'Ambient sounds of the map.' },
  PlayerVoiceVolume: { desc: 'Teammates in voice chat.' },

  Damage_Enabled: { desc: 'Numbers for the damage you deal.' },
  EnemyDamage_Enabled: { desc: 'Numbers for the damage you take.' },
  Heal_Enabled: { desc: 'Health you recover.' },
  Gold_Enabled: { desc: 'Gold you earn.' },
  Experience_Enabled: { desc: 'Experience you earn.' },
  ManaDamage_Enabled: { desc: 'Mana you lose to enemy effects.' },
  Dodge_Enabled: { desc: 'Attacks that miss or are dodged.' },
  Invulnerable_Enabled: { desc: 'Status text such as Invulnerable or Immune.' },
  Level_Enabled: { desc: 'Level up announcements.' },
  QuestReceived_Enabled: { desc: 'Quest progress from champions and items that have one.' },
  Score_Enabled: { desc: 'Points in modes with a score.' },
};

export const gameSettingInfo = (key: string): GameSettingInfo | undefined => DEFS[key];
