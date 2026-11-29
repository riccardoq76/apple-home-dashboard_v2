import { CustomizationManager } from '../utils/CustomizationManager';
import { DashboardConfig } from '../config/DashboardConfig';
import { MediaDialogManager } from '../utils/MediaDialogManager';
import { localize } from '../utils/LocalizationService';

/**
 * "Now playing" row at the top of the home page, right under the chips.
 *
 * Shows what one speaker or TV is playing: artwork, title, artist, the player's room and name,
 * a hairline progress bar and previous / play-pause / next. It is a thin full-width row in the same grey
 * glass as the calendar and weather cards, so it blends with the other home widgets. It appears by itself when something starts playing and goes
 * away when everything stops; a paused player stays for a few minutes so it can be resumed from here.
 * With several players at once it shows the one that started last, with "+N" for the others.
 * Tapping the card opens the same media dialog as the speaker cards.
 */

// MediaPlayerEntityFeature bit flags (same as MediaDialogManager).
const FEATURE_PAUSE = 1;
const FEATURE_PREVIOUS_TRACK = 16;
const FEATURE_NEXT_TRACK = 32;
const FEATURE_STOP = 4096;
const FEATURE_PLAY = 16384;

/** How long a paused player keeps the card on screen. */
const PAUSED_GRACE_MS = 10 * 60 * 1000;

interface Candidate {
  id: string;
  state: any;
  playing: boolean;
  changedAt: number;
}

export class NowPlayingSection {
  private customizationManager: CustomizationManager;
  private hass: any;
  private slot?: HTMLElement;
  private excluded: Set<string> = new Set();
  private currentId = '';
  // null = nothing drawn yet, so a player without artwork still gets its fallback icon
  private lastArtUrl: string | null = null;
  private lastSignature = '';
  private progressTimer?: number;
  private hideTimer?: number;

  constructor(customizationManager: CustomizationManager) {
    this.customizationManager = customizationManager;
  }

  /** Players that can ever show up in the card: the section exists when there is at least one. */
  static getPlayers(hass: any, excluded: Set<string>): string[] {
    return Object.keys(hass?.states || {}).filter((id) => {
      if (!id.startsWith('media_player.') || excluded.has(id)) return false;
      const registry = hass.entities?.[id];
      if (registry && (registry.hidden || registry.hidden_by || registry.disabled_by)) return false;
      return !DashboardConfig.isMediaPlayerGroup(hass.states[id]?.attributes);
    });
  }

  static hasPlayers(hass: any, excluded: Set<string>): boolean {
    return NowPlayingSection.getPlayers(hass, excluded).length > 0;
  }

  async render(container: HTMLElement, hass: any): Promise<void> {
    this.hass = hass;
    this.excluded = new Set((await this.customizationManager.getExcludedFromDashboard()) || []);
    this.injectStyles(container);

    // A fresh render (navigation, settings change) replaces the old slot
    this.clearTimers();
    this.currentId = '';
    this.lastArtUrl = null;
    this.lastSignature = '';

    const slot = document.createElement('div');
    slot.className = 'apple-now-playing-slot';
    slot.innerHTML = `
      <div class="np-collapse">
        <div class="apple-now-playing-card" role="button" tabindex="0">
          <div class="np-art"></div>
          <div class="np-text">
            <span class="np-title"></span>
            <span class="np-sub">
              <ha-icon class="np-device-icon"></ha-icon>
              <span class="np-sub-text"></span>
              <span class="np-more"></span>
            </span>
          </div>
          <div class="np-controls">
            <button class="np-btn prev" aria-label="previous"><ha-icon icon="mdi:rewind"></ha-icon></button>
            <button class="np-btn main" aria-label="play/pause"><ha-icon icon="mdi:pause"></ha-icon></button>
            <button class="np-btn next" aria-label="next"><ha-icon icon="mdi:fast-forward"></ha-icon></button>
          </div>
          <div class="np-progress"><div class="np-progress-fill"></div></div>
        </div>
      </div>`;
    container.appendChild(slot);
    this.slot = slot;

    const card = slot.querySelector('.apple-now-playing-card') as HTMLElement;
    const open = () => {
      if (this.currentId) MediaDialogManager.open(this.hass, this.currentId);
    };
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });

    const bindButton = (selector: string, action: () => void) => {
      const btn = slot.querySelector(selector) as HTMLButtonElement;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.currentId) action();
      });
    };
    bindButton('.np-btn.prev', () => this.call('media_previous_track'));
    bindButton('.np-btn.next', () => this.call('media_next_track'));
    bindButton('.np-btn.main', () => this.togglePlay());

    this.update(hass);
  }

  /** Called on every hass update while the home page is shown. */
  update(hass: any): void {
    this.hass = hass;
    const slot = this.slot;
    if (!slot) return;
    if (!slot.isConnected) {
      this.clearTimers();
      return;
    }

    const now = Date.now();
    const candidates = this.getCandidates(hass, now);
    const chosen = candidates[0];

    if (!chosen) {
      this.currentId = '';
      slot.classList.remove('visible');
      this.clearTimers();
      return;
    }

    this.currentId = chosen.id;
    slot.classList.add('visible');

    // Players grouped with the chosen one play the same thing: don't count them as "others"
    const members: string[] = Array.isArray(chosen.state.attributes?.group_members)
      ? chosen.state.attributes.group_members
      : [];
    const others = candidates.slice(1).filter((c) => c.playing && !members.includes(c.id)).length;

    this.renderContent(chosen, others);
    this.updateProgress();
    this.scheduleTimers(chosen, now);
  }

  private getCandidates(hass: any, now: number): Candidate[] {
    return NowPlayingSection.getPlayers(hass, this.excluded)
      .map((id) => {
        const state = hass.states[id];
        const playing = state.state === 'playing' || state.state === 'buffering';
        const changedAt = new Date(state.last_changed || 0).getTime();
        return { id, state, playing, changedAt };
      })
      .filter((c) => c.playing || (c.state.state === 'paused' && now - c.changedAt < PAUSED_GRACE_MS))
      .sort((a, b) => Number(b.playing) - Number(a.playing) || b.changedAt - a.changedAt);
  }

  private renderContent(chosen: Candidate, others: number): void {
    const slot = this.slot!;
    const a = chosen.state.attributes || {};
    const playerName = a.friendly_name || chosen.id;
    const area = this.getAreaName(chosen.id);

    const hasMedia = !!(a.media_title || a.app_name);
    const title = a.media_title || a.app_name || playerName;
    const artist =
      a.media_artist || a.media_series_title || a.media_album_name || (a.media_title ? a.app_name : '') || '';
    // Without media info the title already is the player's name: show only its room (or the state) below
    const device = !hasMedia
      ? area || localize(chosen.playing ? 'status.playing' : 'status.paused')
      : area && !playerName.toLowerCase().includes(area.toLowerCase())
        ? `${area} · ${playerName}`
        : playerName;
    const icon = DashboardConfig.isTelevision(chosen.id, a) ? 'mdi:television' : 'mdi:speaker';
    const features = (a.supported_features as number) || 0;

    // Rebuild text only when something visible changed (hass updates arrive often)
    const signature = [chosen.id, chosen.state.state, title, artist, device, icon, others, features].join('\u0001');
    if (signature !== this.lastSignature) {
      this.lastSignature = signature;
      (slot.querySelector('.np-title') as HTMLElement).textContent = title;
      (slot.querySelector('.np-sub-text') as HTMLElement).textContent = [artist, device].filter(Boolean).join(' · ');
      (slot.querySelector('.np-device-icon') as HTMLElement).setAttribute('icon', icon);
      const more = slot.querySelector('.np-more') as HTMLElement;
      more.textContent = others > 0 ? `+${others}` : '';
      more.style.display = others > 0 ? '' : 'none';

      const supports = (flag: number) => (features & flag) !== 0;
      (slot.querySelector('.np-btn.prev') as HTMLElement).style.display = supports(FEATURE_PREVIOUS_TRACK)
        ? ''
        : 'none';
      (slot.querySelector('.np-btn.next') as HTMLElement).style.display = supports(FEATURE_NEXT_TRACK) ? '' : 'none';
      slot.querySelector('.np-btn.main ha-icon')!.setAttribute('icon', chosen.playing ? 'mdi:pause' : 'mdi:play');
    }

    const url = this.getArtUrl(a);
    if (url !== this.lastArtUrl) {
      this.lastArtUrl = url;
      const artBox = slot.querySelector('.np-art') as HTMLElement;
      const fallback = () => {
        artBox.innerHTML = '';
        const iconEl = document.createElement('ha-icon');
        iconEl.setAttribute('icon', icon === 'mdi:television' ? 'mdi:television-play' : 'mdi:music');
        artBox.appendChild(iconEl);
        artBox.classList.add('empty');
      };
      if (url) {
        const img = document.createElement('img');
        img.alt = '';
        img.onerror = fallback;
        img.onload = () => artBox.classList.remove('empty');
        img.src = url;
        artBox.innerHTML = '';
        artBox.appendChild(img);
      } else {
        fallback();
      }
    }
  }

  private updateProgress(): void {
    const slot = this.slot;
    const state = this.hass?.states?.[this.currentId];
    if (!slot || !state) return;
    const bar = slot.querySelector('.np-progress') as HTMLElement;
    const a = state.attributes || {};
    const duration = typeof a.media_duration === 'number' && a.media_duration > 0 ? a.media_duration : null;
    if (!duration || typeof a.media_position !== 'number') {
      bar.style.visibility = 'hidden';
      return;
    }
    let pos = a.media_position;
    if (state.state === 'playing' && a.media_position_updated_at) {
      pos += (Date.now() - new Date(a.media_position_updated_at).getTime()) / 1000;
    }
    const fraction = Math.min(1, Math.max(0, pos / duration));
    bar.style.visibility = '';
    (slot.querySelector('.np-progress-fill') as HTMLElement).style.width = `${(fraction * 100).toFixed(2)}%`;
  }

  private scheduleTimers(chosen: Candidate, now: number): void {
    // Move the progress bar between hass updates while playing
    if (chosen.playing && !this.progressTimer) {
      this.progressTimer = window.setInterval(() => {
        if (!this.slot?.isConnected) {
          this.clearTimers();
          return;
        }
        this.updateProgress();
      }, 1000);
    } else if (!chosen.playing && this.progressTimer) {
      window.clearInterval(this.progressTimer);
      this.progressTimer = undefined;
    }

    // A paused player has to leave the card even when no hass update arrives
    if (this.hideTimer) {
      window.clearTimeout(this.hideTimer);
      this.hideTimer = undefined;
    }
    if (!chosen.playing) {
      const wait = Math.max(1000, PAUSED_GRACE_MS - (now - chosen.changedAt) + 500);
      this.hideTimer = window.setTimeout(() => {
        this.hideTimer = undefined;
        this.update(this.hass);
      }, wait);
    }
  }

  private clearTimers(): void {
    if (this.progressTimer) window.clearInterval(this.progressTimer);
    if (this.hideTimer) window.clearTimeout(this.hideTimer);
    this.progressTimer = undefined;
    this.hideTimer = undefined;
  }

  private call(service: string): void {
    this.hass?.callService('media_player', service, { entity_id: this.currentId });
  }

  private togglePlay(): void {
    const state = this.hass?.states?.[this.currentId];
    if (!state) return;
    const features = (state.attributes?.supported_features as number) || 0;
    const supports = (flag: number) => (features & flag) !== 0;
    if (state.state === 'playing' || state.state === 'buffering') {
      this.call(supports(FEATURE_PAUSE) ? 'media_pause' : supports(FEATURE_STOP) ? 'media_stop' : 'media_play_pause');
    } else {
      this.call(supports(FEATURE_PLAY) ? 'media_play' : 'media_play_pause');
    }
  }

  private getArtUrl(attributes: any): string {
    const url: string = attributes.entity_picture_local || attributes.entity_picture || '';
    if (!url) return '';
    return typeof this.hass?.hassUrl === 'function' ? this.hass.hassUrl(url) : url;
  }

  private getAreaName(entityId: string): string {
    const entity = this.hass?.entities?.[entityId];
    const areaId = entity?.area_id || (entity?.device_id ? this.hass?.devices?.[entity.device_id]?.area_id : undefined);
    return (areaId && this.hass?.areas?.[areaId]?.name) || '';
  }

  private injectStyles(container: HTMLElement): void {
    const shadowRoot = container.getRootNode() as ShadowRoot;
    if (!shadowRoot || !(shadowRoot instanceof ShadowRoot)) return;
    if (shadowRoot.querySelector('#apple-now-playing-styles')) return;

    const style = document.createElement('style');
    style.id = 'apple-now-playing-styles';
    // Same look as the other home cards (calendar, weather): grey glass, white text, Apple fonts
    style.textContent = `
      /* Opens and closes smoothly (0fr -> 1fr), so the sections below slide instead of jumping */
      .apple-now-playing-slot {
        display: grid;
        grid-template-rows: 0fr;
        opacity: 0;
        width: 100%;
        transition: grid-template-rows 0.35s ease, opacity 0.25s ease;
      }
      .apple-now-playing-slot.visible { grid-template-rows: 1fr; opacity: 1; }
      .np-collapse { min-height: 0; overflow: hidden; container-type: inline-size; }
      .apple-now-playing-slot:not(.visible) .np-collapse { pointer-events: none; }

      .apple-now-playing-card {
        position: relative;
        margin-top: 14px;
        padding: 7px 8px 9px 7px;
        display: grid;
        grid-template-columns: auto minmax(0, 1fr) auto;
        align-items: center;
        gap: 10px;
        border-radius: 16px;
        /* Same frosted grey glass as the calendar, weather and battery cards */
        background: var(--apple-card-bg-inactive, rgba(0, 0, 0, 0.3));
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1px solid rgba(255, 255, 255, 0.08);
        color: white;
        box-sizing: border-box;
        width: 100%;
        cursor: pointer;
        overflow: hidden;
        font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, sans-serif;
        transition: transform 0.2s ease;
        -webkit-tap-highlight-color: transparent;
        outline: none;
      }
      .apple-now-playing-card:active { transform: scale(0.99); }

      .np-art {
        width: 40px;
        height: 40px;
        border-radius: 9px;
        overflow: hidden;
        background: rgba(255, 255, 255, 0.1);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .np-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .np-art ha-icon { --mdc-icon-size: 22px; color: rgba(255, 255, 255, 0.55); }

      .np-text { display: flex; flex-direction: column; min-width: 0; }
      .np-title, .np-sub-text {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .np-title {
        font-size: 14px;
        font-weight: 600;
        letter-spacing: -0.3px;
        line-height: 1.3;
      }
      .np-sub {
        display: flex;
        align-items: center;
        gap: 4px;
        min-width: 0;
        font-size: 12px;
        font-weight: 500;
        line-height: 1.3;
        color: rgba(255, 255, 255, 0.6);
      }
      .np-device-icon { --mdc-icon-size: 13px; flex-shrink: 0; }
      .np-more {
        flex-shrink: 0;
        padding: 0 5px;
        border-radius: 7px;
        background: rgba(255, 255, 255, 0.15);
        font-size: 11px;
        font-weight: 600;
        line-height: 15px;
      }

      .np-controls { display: flex; align-items: center; }
      .np-btn {
        width: 36px;
        height: 36px;
        border: none;
        border-radius: 50%;
        background: transparent;
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        transition: background 0.15s ease, transform 0.15s ease;
      }
      .np-btn ha-icon { --mdc-icon-size: 22px; }
      .np-btn.main ha-icon { --mdc-icon-size: 26px; }
      .np-btn:active { background: rgba(255, 255, 255, 0.15); transform: scale(0.92); }

      /* Hairline progress along the bottom edge of the row */
      .np-progress {
        position: absolute;
        left: 14px;
        right: 14px;
        bottom: 3px;
        height: 2px;
        border-radius: 1px;
        background: rgba(255, 255, 255, 0.15);
        overflow: hidden;
      }
      .np-progress-fill {
        height: 100%;
        width: 0;
        background: rgba(255, 255, 255, 0.7);
        transition: width 1s linear;
      }
      /* RTL: direction is inherited, so the grid and the fill (a block at inline-start) flip by themselves */

      /* Narrow phones: keep only play/pause */
      @container (max-width: 380px) {
        .np-btn.prev, .np-btn.next { display: none !important; }
      }
    `;
    shadowRoot.appendChild(style);
  }
}
