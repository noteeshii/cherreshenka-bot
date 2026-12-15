<script setup lang="ts">
import type { NewYearStickerEffect } from '../types';
defineProps<{ effect: NewYearStickerEffect }>();
</script>

<template>
  <svg
    class="new-year-decoration"
    viewBox="0 0 100 110"
    aria-hidden="true"
    stroke="#38263b"
    stroke-width="3"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <g v-if="effect === 'snowman'" class="winter-sway" fill="#f7fcff">
      <path d="M66 74l21-12 5-9m-5 9 10 1" stroke="#78402a" stroke-width="5" />
      <g class="winter-wave">
        <path d="M34 75L13 54" stroke="#78402a" stroke-width="5" />
        <path fill="#ed364c" d="M9 58C-4 44 6 36 13 44Q21 39 19 52Z" />
      </g>
      <ellipse cx="50" cy="79" rx="29" ry="25" />
      <path d="M28 87Q50 105 76 81Q69 102 49 102Q33 101 28 87" fill="#b9e5fa" stroke="none" />
      <path d="M60 59l16 27-12 5-11-29" fill="#ed364c" />
      <circle cx="50" cy="41" r="24" />
      <path fill="#ed364c" d="M25 35Q21 6 62 10L78 22Q64 18 73 32Z" />
      <circle cx="79" cy="21" r="8" />
      <path d="M25 38Q19 35 23 28Q50 18 75 28Q79 34 74 38Q51 31 25 38Z" />
      <path fill="#ed364c" d="M28 56Q50 64 72 56Q80 60 73 68Q49 76 26 67Q21 61 28 56Z" />
      <path d="M37 62l-2 6m10-5-2 6" stroke="#ffda76" />
      <path fill="#ff922d" d="M48 46L34 51L50 52Z" stroke-width="2" />
      <path d="M48 55q4 3 8-1" fill="none" stroke-width="2" />
      <circle v-for="y in [79, 89]" :key="y" cx="48" :cy="y" r="2" fill="#38263b" />
    </g>
    <g v-else-if="effect === 'reindeer'" class="winter-peek" fill="#d98749">
      <path
        d="M34 47L20 26L21 12M20 26L8 21M66 47L80 26L79 12M80 26L92 21"
        stroke="#683729"
        stroke-width="7"
        fill="none"
      />
      <g class="winter-ears">
        <path d="M32 46Q17 28 3 37Q8 58 28 56M68 46Q83 28 97 37Q92 58 72 56" />
        <path d="M12 41L24 50M88 41L76 50" stroke="#ffb394" stroke-width="5" />
      </g>
      <path d="M31 85Q50 73 69 85L76 104H24Z" fill="#178a74" />
      <path d="M50 30C86 30 93 93 50 93S14 30 50 30Z" />
      <ellipse cx="50" cy="76" rx="22" ry="15" fill="#ffdfae" stroke="none" />
      <path d="M43 81q7 8 14 0" fill="none" />
      <ellipse class="winter-nose" cx="50" cy="70" rx="10" ry="8" fill="#ea2444" />
      <path d="M46 68l3-1" stroke="white" />
      <path d="M43 39l2 4m6-6v4m7-2-2 4" stroke="#ffe0ac" />
    </g>
    <g v-else-if="effect === 'tree'" class="winter-sway">
      <rect x="41" y="83" width="18" height="22" rx="3" fill="#a45734" />
      <path
        fill="#128368"
        d="M50 12L22 49L32 48L12 73L26 71L5 94Q50 102 95 94L74 71L88 73L68 48L78 49Z"
      />
      <path
        d="M33 39Q50 50 68 39M25 60Q50 75 75 60M17 81Q50 98 83 81"
        fill="none"
        stroke="#ffe98b"
        stroke-width="2"
      />
      <circle
        v-for="([cx, cy], i) in [
          [37, 41],
          [50, 44],
          [63, 41],
          [29, 62],
          [43, 67],
          [57, 67],
          [71, 62],
          [21, 83],
          [35, 88],
          [50, 90],
          [65, 88],
          [79, 83],
        ]"
        :key="i"
        :cx="cx"
        :cy="cy"
        r="4"
        stroke-width="1.5"
        :fill="['#ff5670', '#fff585', '#62deff'][i % 3]"
        class="winter-light"
        :style="{ animationDelay: -i * 0.37 + 's' }"
      />
      <path
        class="winter-light"
        fill="#ffda47"
        d="M50 2L55 12L66 13L58 21L60 32L50 27L40 32L42 21L34 13L45 12Z"
      />
    </g>
    <g v-else fill="#ffce47">
      <rect x="13" y="46" width="74" height="56" rx="6" fill="#e52e51" />
      <path d="M15 50H85V62H15Z" fill="#b41d45" stroke="none" />
      <path d="M41 51H59V102H41Z" />
      <path d="M50 37C8 42 10 5 28 11Q41 13 50 37Q59 13 72 11C90 5 92 42 50 37Z" />
      <path d="M29 24L44 34M71 24L56 34" stroke="#cf7025" fill="none" />
      <rect x="41" y="26" width="18" height="15" rx="6" />
      <rect x="7" y="36" width="86" height="18" rx="4" fill="#ff5064" />
      <path d="M39 36H61V54H39Z" />
      <path
        class="winter-light"
        fill="#fff3bc"
        stroke="none"
        d="M27 67L30 76L37 79L30 82L27 91L24 82L17 79L24 76Z M73 65L75 71L81 73L75 75L73 81L71 75L65 73L71 71Z"
      />
    </g>
    <g
      v-if="effect === 'snowman' || effect === 'reindeer'"
      class="winter-eyes"
      :transform="effect === 'reindeer' ? 'translate(0 13)' : undefined"
    >
      <g class="winter-blink" fill="#38263b">
        <ellipse v-for="x in [39, 61]" :key="x" :cx="x" cy="43" rx="1.6" ry="2.7" />
      </g>
      <path d="M32 49h4m28 0h4" stroke="#ff9999" stroke-width="4" />
    </g>
  </svg>
</template>
