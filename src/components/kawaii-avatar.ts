import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

type AvatarVariant = 'coral' | 'mango' | 'lemon' | 'mint' | 'ice' | 'lavender';
type AvatarMood = 'normal' | 'combat';

const palette: Record<AvatarVariant, { base: string; cheek: string; glow: string }> = {
  coral: { base: '#ff7684', cheek: '#ff4d91', glow: '#ffc0c7' },
  mango: { base: '#ffc36f', cheek: '#ff9877', glow: '#ffe0ad' },
  lemon: { base: '#f8e58c', cheek: '#f47acc', glow: '#fff5b6' },
  mint: { base: '#67d8bd', cheek: '#f579c6', glow: '#aef2df' },
  ice: { base: '#c9dfec', cheek: '#f572c2', glow: '#e9f6fb' },
  lavender: { base: '#e0a9dc', cheek: '#f56eb8', glow: '#f2cdf0' },
};

const faceByVariant: Record<AvatarVariant, unknown> = {
  coral: html`
    <path class="brow" d="M32 70 C44 77, 55 80, 69 77" />
    <path class="brow" d="M122 77 C136 80, 147 77, 159 70" />
    <ellipse class="eye" cx="59" cy="88" rx="17" ry="23" />
    <ellipse class="eye" cx="132" cy="88" rx="17" ry="23" />
    <circle class="spark" cx="51" cy="88" r="6" />
    <circle class="spark" cx="124" cy="88" r="6" />
    <path class="mouth" d="M83 109 C91 95, 101 95, 109 109" />
  `,
  mango: html`
    <path class="closed" d="M38 88 C55 93, 72 92, 88 86" />
    <path class="closed" d="M116 86 C132 92, 149 93, 166 88" />
    <circle class="dot" cx="101" cy="103" r="5" />
    <path class="tear" d="M47 92 C34 115, 62 116, 49 92 Z" />
  `,
  lemon: html`
    <ellipse class="eye" cx="62" cy="84" rx="23" ry="32" />
    <ellipse class="eye" cx="141" cy="84" rx="23" ry="32" />
    <circle class="spark" cx="55" cy="75" r="8" />
    <circle class="spark" cx="73" cy="88" r="6" />
    <circle class="spark" cx="134" cy="75" r="8" />
    <circle class="spark" cx="152" cy="88" r="6" />
    <path class="open-mouth" d="M83 103 C88 88, 116 88, 121 103 C117 124, 87 124, 83 103 Z" />
  `,
  mint: html`
    <path class="smile-eye" d="M31 96 C39 82, 55 82, 63 96" />
    <path class="smile-eye" d="M139 96 C147 82, 163 82, 171 96" />
    <path class="smile" d="M72 98 C85 112, 116 112, 129 98" />
    <path class="tongue" d="M88 106 C95 120, 108 120, 115 106 Z" />
  `,
  ice: html`
    <path class="sleep-eye" d="M40 90 C40 115, 78 115, 78 90" />
    <path class="sleep-eye" d="M124 90 C124 115, 162 115, 162 90" />
    <path class="drool-mouth" d="M86 116 C95 106, 107 106, 116 116 C109 122, 94 122, 86 116 Z" />
    <path class="drool" d="M101 121 C96 137, 108 137, 103 121" />
  `,
  lavender: html`
    <path class="squint" d="M35 92 C49 86, 63 87, 76 97" />
    <path class="squint" d="M128 97 C141 87, 155 86, 169 92" />
    <path class="tiny-mouth" d="M94 95 C94 107, 108 107, 108 95" />
  `,
};

const combatFace = html`
  <path class="brow" d="M31 75 C46 67, 61 70, 74 80" />
  <path class="brow" d="M128 80 C141 70, 156 67, 171 75" />
  <ellipse class="eye" cx="61" cy="91" rx="15" ry="21" />
  <ellipse class="eye" cx="141" cy="91" rx="15" ry="21" />
  <circle class="spark" cx="55" cy="88" r="5" />
  <circle class="spark" cx="135" cy="88" r="5" />
  <path class="mouth" d="M87 118 C95 108, 108 108, 116 118" />
`;

@customElement('kawaii-avatar')
export class KawaiiAvatar extends LitElement {
  @property({ type: String }) variant: AvatarVariant = 'mint';
  @property({ type: String }) mood: AvatarMood = 'normal';
  @property({ type: Number }) size = 92;
  @property({ type: Boolean, reflect: true }) active = false;

  static styles = css`
    :host {
      display: inline-grid;
      width: var(--avatar-size, 92px);
      aspect-ratio: 1.12;
      place-items: center;
    }

    :host([active]) svg {
      animation: avatar-bounce 760ms ease-in-out infinite;
    }

    svg {
      display: block;
      width: 100%;
      height: auto;
      overflow: visible;
      filter: drop-shadow(0 8px 0 rgba(50, 29, 50, 0.38));
    }

    .body {
      stroke: #5a2850;
      stroke-width: 6;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .shine,
    .spark {
      fill: #fff;
      opacity: 0.92;
    }

    .cheek {
      opacity: 0.95;
    }

    .eye {
      fill: #5a2850;
    }

    .brow,
    .mouth,
    .closed,
    .smile-eye,
    .smile,
    .sleep-eye,
    .squint,
    .tiny-mouth {
      fill: none;
      stroke: #5a2850;
      stroke-width: 7;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .dot {
      fill: #5a2850;
    }

    .open-mouth,
    .tongue,
    .drool-mouth {
      fill: #ff8898;
      stroke: #5a2850;
      stroke-width: 6;
      stroke-linejoin: round;
    }

    .tear,
    .drool {
      fill: #6ed7ff;
      stroke: #5a2850;
      stroke-width: 4;
      stroke-linejoin: round;
    }

    @keyframes avatar-bounce {
      0%,
      100% {
        transform: translateY(0) rotate(-2deg);
      }
      50% {
        transform: translateY(-15%) rotate(3deg);
      }
    }
  `;

  protected willUpdate(): void {
    this.style.setProperty('--avatar-size', `${this.size}px`);
  }

  render() {
    const colors = palette[this.variant] ?? palette.mint;
    const face = this.mood === 'combat' ? combatFace : faceByVariant[this.variant];

    return html`
      <svg viewBox="0 0 204 160" aria-hidden="true">
        <ellipse cx="102" cy="146" rx="78" ry="12" fill="#6d5267" opacity="0.35" />
        <path class="body" fill="${colors.base}" d="M17 91 C17 36, 54 10, 102 10 C150 10, 187 36, 187 91 C187 134, 153 146, 102 146 C51 146, 17 134, 17 91 Z" />
        <ellipse cx="102" cy="29" rx="36" ry="15" fill="${colors.glow}" opacity="0.78" />
        <path class="shine" d="M35 58 C42 43, 48 37, 56 32" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none" />
        <circle class="shine" cx="66" cy="25" r="5" />
        <circle class="cheek" cx="44" cy="108" r="18" fill="${colors.cheek}" />
        <circle class="cheek" cx="160" cy="108" r="18" fill="${colors.cheek}" />
        ${face}
      </svg>
    `;
  }
}
