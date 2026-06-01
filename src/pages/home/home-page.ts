import { html, LitElement, nothing } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { PageController } from '@open-cells/page-controller';
import '../../components/kawaii-avatar.js';

type BattleMode = 'direct' | 'elimination';
type Screen = 'setup' | 'battle' | 'result';
type AvatarVariant = 'coral' | 'mango' | 'lemon' | 'mint' | 'ice' | 'lavender';

interface Participant {
  id: number;
  name: string;
  avatar: AvatarVariant;
}

const avatars: AvatarVariant[] = ['mint', 'coral', 'mango', 'lemon', 'ice', 'lavender'];
const battlePositions = [
  'left-[17%] top-[18%]',
  'left-[41%] top-[14%]',
  'left-[66%] top-[22%]',
  'left-[25%] top-[50%]',
  'left-[51%] top-[48%]',
  'left-[72%] top-[56%]',
  'left-[36%] top-[68%]',
  'left-[58%] top-[74%]',
];

@customElement('home-page')
export class HomePage extends LitElement {
  pageController = new PageController(this);

  @state() private participants: Participant[] = [];
  @state() private participantName = '';
  @state() private battleMode: BattleMode = 'direct';
  @state() private screen: Screen = 'setup';
  @state() private resultParticipant: Participant | null = null;
  @state() private resultKind: 'winner' | 'loser' = 'winner';
  @state() private isFighting = false;
  @state() private round = 1;
  @state() private isAudioMuted = false;

  private nextId = 1;
  private battleTimeout?: number;
  private backgroundAudio?: HTMLAudioElement;
  private readonly audioSource = '/audio/battle-loop.mp3';
  private readonly resumeAudioOnInteraction = () => {
    if (!this.isAudioMuted) {
      void this.playBackgroundAudio();
    }
  };

  protected createRenderRoot(): HTMLElement | DocumentFragment {
    return this;
  }

  firstUpdated() {
    this.backgroundAudio = new Audio(this.audioSource);
    this.backgroundAudio.loop = true;
    this.backgroundAudio.volume = 0.42;
    this.backgroundAudio.preload = 'auto';

    void this.playBackgroundAudio();
    window.addEventListener('pointerdown', this.resumeAudioOnInteraction, { once: true });
    window.addEventListener('keydown', this.resumeAudioOnInteraction, { once: true });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearTimeout(this.battleTimeout);
    window.removeEventListener('pointerdown', this.resumeAudioOnInteraction);
    window.removeEventListener('keydown', this.resumeAudioOnInteraction);
    this.backgroundAudio?.pause();
    this.backgroundAudio = undefined;
  }

  private async playBackgroundAudio() {
    if (!this.backgroundAudio || this.isAudioMuted) {
      return;
    }

    try {
      await this.backgroundAudio.play();
    } catch {
      // Some browsers block autoplay until the first user interaction.
    }
  }

  private toggleAudio() {
    this.isAudioMuted = !this.isAudioMuted;

    if (!this.backgroundAudio) {
      return;
    }

    if (this.isAudioMuted) {
      this.backgroundAudio.pause();
      return;
    }

    void this.playBackgroundAudio();
  }

  private addParticipant() {
    const name = this.participantName.trim();
    if (!name) {
      return;
    }

    const participant: Participant = {
      id: this.nextId,
      name,
      avatar: avatars[(this.nextId - 1) % avatars.length],
    };

    this.nextId += 1;
    this.participants = [...this.participants, participant];
    this.participantName = '';
    this.screen = 'setup';
    this.resultParticipant = null;
  }

  private removeParticipant(id: number) {
    this.participants = this.participants.filter((participant) => participant.id !== id);
  }

  private startBattle() {
    if (this.participants.length < 2 || this.isFighting) {
      return;
    }

    const duration = this.battleMode === 'direct' ? 10000 : 3500;
    this.screen = 'battle';
    this.isFighting = true;
    this.resultParticipant = null;

    window.clearTimeout(this.battleTimeout);
    this.battleTimeout = window.setTimeout(() => {
      const selected = this.pickRandomParticipant();

      if (this.battleMode === 'direct') {
        this.resultKind = 'winner';
        this.resultParticipant = selected;
      } else {
        const remaining = this.participants.filter((participant) => participant.id !== selected.id);
        this.resultKind = remaining.length === 1 ? 'winner' : 'loser';
        this.resultParticipant = remaining.length === 1 ? remaining[0] : selected;
        this.participants = remaining;
        this.round += 1;
      }

      this.isFighting = false;
      this.screen = 'result';
    }, duration);
  }

  private pickRandomParticipant() {
    const index = Math.floor(Math.random() * this.participants.length);
    return this.participants[index];
  }

  private resetBattle() {
    window.clearTimeout(this.battleTimeout);
    this.participants = [];
    this.participantName = '';
    this.screen = 'setup';
    this.resultParticipant = null;
    this.isFighting = false;
    this.round = 1;
    this.nextId = 1;
  }

  private continueAfterResult() {
    if (this.battleMode === 'direct' || this.participants.length < 2) {
      this.screen = 'setup';
      return;
    }

    this.screen = 'setup';
    this.resultParticipant = null;
  }

  private updateName(event: Event) {
    this.participantName = (event.target as HTMLInputElement).value;
  }

  private updateMode(event: Event) {
    this.battleMode = (event.target as HTMLSelectElement).value as BattleMode;
    this.screen = 'setup';
    this.resultParticipant = null;
  }

  private handleNameKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      this.addParticipant();
    }
  }

  private get canBattle() {
    return this.participants.length > 1 && !this.isFighting;
  }

  render() {
    return html`
      <section class="min-h-screen bg-[#edf6fc] px-4 py-5 text-[#28282c] sm:px-6 lg:px-10">
        <div class="mx-auto flex min-h-[calc(100vh-2.5rem)] max-w-7xl flex-col rounded-[28px] border-[3px] border-[#292929] bg-[#f3f9fe] p-4 shadow-[0_18px_50px_rgba(43,42,50,0.12)] sm:p-6 lg:p-8">
          <header class="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p class="font-mono text-sm uppercase tracking-[0.18em] text-[#55616b]">Open Cells Royal Rumble</p>
              <h1 class="mt-1 text-2xl font-black uppercase text-[#23242a] sm:text-4xl">Random Winner</h1>
            </div>
            <div class="flex items-center gap-2">
              <button
                class="grid h-10 w-10 place-items-center rounded-full border-2 border-[#292929] bg-white shadow-[0_3px_0_#292929] transition hover:-translate-y-0.5"
                @click=${this.toggleAudio}
                title=${this.isAudioMuted ? 'Encender musica' : 'Apagar musica'}
                aria-label=${this.isAudioMuted ? 'Encender musica de fondo' : 'Apagar musica de fondo'}
              >
                ${this.renderAudioIcon()}
              </button>
              <div class="rounded-full border-2 border-[#292929] bg-white px-4 py-2 font-mono text-sm uppercase">
                Ronda ${this.round}
              </div>
            </div>
          </header>

          <div class="grid flex-1 gap-5 lg:grid-cols-[310px_minmax(0,1fr)]">
            ${this.renderRosterPanel()}
            ${this.renderArenaPanel()}
          </div>
        </div>
      </section>
    `;
  }

  private renderRosterPanel() {
    return html`
      <aside class="flex min-h-[520px] flex-col gap-4 rounded-[22px] border-2 border-[#292929] bg-white/70 p-4">
        <div>
          <h2 class="mb-3 font-mono text-sm uppercase tracking-[0.14em]">Lista de participantes</h2>
          <div class="grid grid-cols-[1fr_48px] gap-2">
            <input
              class="h-11 rounded-lg border-2 border-[#292929] bg-white px-3 text-sm font-bold uppercase outline-none transition focus:ring-4 focus:ring-[#8ce6d2]"
              .value=${this.participantName}
              placeholder="Nombre"
              maxlength="24"
              ?disabled=${this.isFighting}
              @input=${this.updateName}
              @keydown=${this.handleNameKeydown}
            />
            <button
              class="h-11 rounded-lg border-2 border-[#292929] bg-[#fff7a8] text-xl font-black shadow-[0_3px_0_#292929] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
              ?disabled=${!this.participantName.trim() || this.isFighting}
              @click=${this.addParticipant}
              aria-label="Agregar participante"
            >
              +
            </button>
          </div>
        </div>

        <div class="min-h-0 flex-1 overflow-y-auto rounded-[20px] border-2 border-[#292929] bg-[#f8fcff] p-3">
          ${this.participants.length === 0
            ? html`<p class="mt-10 text-center font-mono text-sm uppercase text-slate-500">Agrega nombres para comenzar</p>`
            : html`
                <ul class="space-y-2">
                  ${this.participants.map(
                    (participant) => html`
                      <li class="grid grid-cols-[34px_1fr_28px] items-center gap-2 rounded-xl bg-white px-2 py-1.5 shadow-sm">
                        <kawaii-avatar variant=${participant.avatar} size="34"></kawaii-avatar>
                        <span class="truncate font-mono text-sm font-black uppercase">${participant.name}</span>
                        <button
                          class="grid h-7 w-7 place-items-center rounded-md border border-[#292929] bg-[#ffe3ec] text-sm font-black"
                          ?disabled=${this.isFighting}
                          @click=${() => this.removeParticipant(participant.id)}
                          aria-label="Quitar ${participant.name}"
                        >
                          x
                        </button>
                      </li>
                    `,
                  )}
                </ul>
              `}
        </div>

        <label class="grid gap-2 font-mono text-xs uppercase tracking-[0.1em]">
          Modo de batalla
          <select
            class="h-11 rounded-lg border-2 border-[#292929] bg-white px-3 font-black outline-none focus:ring-4 focus:ring-[#ffd4e8]"
            .value=${this.battleMode}
            ?disabled=${this.isFighting}
            @change=${this.updateMode}
          >
            <option value="direct">Ganador directo</option>
            <option value="elimination">Eliminacion</option>
          </select>
        </label>

        <button
          class="h-12 rounded-xl border-2 border-[#292929] bg-[#66d8bf] font-mono text-sm font-black uppercase shadow-[0_4px_0_#292929] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
          ?disabled=${!this.canBattle}
          @click=${this.startBattle}
        >
          Iniciar batalla
        </button>
      </aside>
    `;
  }

  private renderAudioIcon() {
    return this.isAudioMuted
      ? html`
          <svg viewBox="0 0 24 24" class="h-5 w-5" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9H4Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
            <path d="m17 9 4 4m0-4-4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        `
      : html`
          <svg viewBox="0 0 24 24" class="h-5 w-5" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9H4Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
            <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        `;
  }

  private renderArenaPanel() {
    return html`
      <section class="relative min-h-[520px] overflow-hidden rounded-[24px] border-2 border-[#292929] bg-[#f8fcff] p-4 sm:p-6">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 class="font-mono text-sm uppercase tracking-[0.14em]">Royal Rumble</h2>
          <div class="flex gap-2">
            <button
              class="rounded-lg border-2 border-[#292929] bg-white px-3 py-2 font-mono text-xs font-black uppercase"
              ?disabled=${this.isFighting}
              @click=${this.resetBattle}
            >
              Reiniciar
            </button>
          </div>
        </div>

        <div class="relative h-[430px] overflow-hidden rounded-[22px] border-2 border-[#292929] bg-[#edf7fd]">
          ${this.screen === 'battle' ? this.renderBattleScreen() : nothing}
          ${this.screen === 'result' ? this.renderResultScreen() : nothing}
          ${this.screen === 'setup' ? this.renderSetupArena() : nothing}
        </div>
      </section>
    `;
  }

  private renderSetupArena() {
    const visibleParticipants = this.participants.slice(0, 18);

    return html`
      <div class="relative h-full">
        ${visibleParticipants.map(
          (participant, index) => html`
            <div class="absolute ${battlePositions[index % battlePositions.length]}" style="transform: translate(${(index % 3) * 18}px, ${Math.floor(index / 3) * 16}px)">
              <kawaii-avatar variant=${participant.avatar} size="58"></kawaii-avatar>
            </div>
          `,
        )}
        ${this.participants.length === 0
          ? html`<div class="grid h-full place-items-center px-8 text-center font-mono text-sm uppercase text-slate-500">La arena espera participantes</div>`
          : nothing}
      </div>
    `;
  }

  private renderBattleScreen() {
    return html`
      <div class="battle-field relative h-full">
        ${this.participants.map(
          (participant, index) => html`
            <div class="fighter fighter-${index % 8}">
              <kawaii-avatar variant=${participant.avatar} mood="combat" size="64" active></kawaii-avatar>
            </div>
          `,
        )}
        <div class="battle-cloud" aria-label="Nube de batalla">
          <span></span><span></span><span></span><span></span>
          <strong>POW!</strong>
        </div>
      </div>
    `;
  }

  private renderResultScreen() {
    if (!this.resultParticipant) {
      return nothing;
    }

    const isWinner = this.resultKind === 'winner';
    const actionLabel = this.battleMode === 'elimination' && this.participants.length > 1 ? 'Siguiente batalla' : 'Volver a la arena';

    return html`
      <div class="grid h-full place-items-center p-5 text-center">
        <div class="result-pop grid gap-4 justify-items-center">
          <p class="font-mono text-3xl font-black uppercase sm:text-5xl">${this.resultParticipant.name}</p>
          <kawaii-avatar variant=${this.resultParticipant.avatar} size="150"></kawaii-avatar>
          <p class="font-mono text-3xl font-black uppercase sm:text-5xl">${isWinner ? 'Ganador!' : 'Eliminado!'}</p>
          <button
            class="rounded-xl border-2 border-[#292929] bg-[#fff7a8] px-5 py-3 font-mono text-sm font-black uppercase shadow-[0_4px_0_#292929]"
            @click=${this.continueAfterResult}
          >
            ${actionLabel}
          </button>
        </div>
      </div>
    `;
  }
}
