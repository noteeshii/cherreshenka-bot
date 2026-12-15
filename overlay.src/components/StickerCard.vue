<script setup lang="ts">
import { computed, ref, type CSSProperties } from 'vue';
import UserBadges from './UserBadges.vue';
import MessageContent from './MessageContent.vue';
import NewYearStickerEffect from './NewYearStickerEffect.vue';
import HalloweenStickerEffect from './HalloweenStickerEffect.vue';
import type { Sticker } from '../types';

const props = defineProps<{
  sticker: Sticker;
  channel: string;
}>();
const emit = defineEmits<{
  togglePin: [id: number];
  move: [id: number, x: number, y: number];
  remove: [id: number];
}>();
const isDragging = ref(false);

// Выбираем более контрастный цвет текста по относительной яркости бумаги.
function contrastingInk(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.179 ? '#fff' : '#000';
}

const winterInk = computed(() => contrastingInk(props.sticker.color));

const position = computed(
  () =>
    ({
      left: `${props.sticker.x}%`,
      top: `${props.sticker.y}%`,
      '--rotate': `${props.sticker.rotation}deg`,
      '--paper': props.sticker.color,
      '--winter-ink': winterInk.value,
    }) as CSSProperties,
);

const effectClass = computed(() => `sticker--${props.sticker.effect}`);
const halloweenEffect = computed(() => props.sticker.halloweenEffect ?? 'none');
const effectNames: Record<Sticker['effect'], string> = {
  none: '',
  foil: 'ФОЛЬГА',
  holographic: 'ГОЛО',
  polychrome: 'ПОЛИХРОМ',
  gold: 'ЗОЛОТО',
};

function startDragging(event: PointerEvent) {
  if (event.button !== 0) {
    return;
  }

  const stickerElement = event.currentTarget as HTMLElement;
  const positionContainer = stickerElement.parentElement;
  const stage = stickerElement.closest('.stage');

  if (!positionContainer || !stage) {
    return;
  }

  const containerElement = positionContainer;
  const stageElement = stage;

  event.preventDefault();
  stickerElement.setPointerCapture(event.pointerId);

  const startX = event.clientX;
  const startY = event.clientY;
  const stickerBounds = stickerElement.getBoundingClientRect();
  const pointerOffsetX = event.clientX - stickerBounds.left;
  const pointerOffsetY = event.clientY - stickerBounds.top;
  let hasMoved = false;

  function move(moveEvent: PointerEvent) {
    const distance = Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY);

    if (distance < 5 && !hasMoved) {
      return;
    }

    hasMoved = true;
    isDragging.value = true;

    const containerBounds = containerElement.getBoundingClientRect();
    const x =
      ((moveEvent.clientX - containerBounds.left - pointerOffsetX) / containerBounds.width) * 100;
    const y =
      ((moveEvent.clientY - containerBounds.top - pointerOffsetY) / containerBounds.height) * 100;

    emit('move', props.sticker.id, x, y);
  }

  function stopDragging(upEvent: PointerEvent) {
    stickerElement.removeEventListener('pointermove', move);
    stickerElement.removeEventListener('pointerup', stopDragging);
    stickerElement.removeEventListener('pointercancel', stopDragging);

    if (!hasMoved) {
      emit('togglePin', props.sticker.id);
      return;
    }

    const stageBounds = stageElement.getBoundingClientRect();
    const isOutsideStage =
      upEvent.clientX < stageBounds.left ||
      upEvent.clientX > stageBounds.right ||
      upEvent.clientY < stageBounds.top ||
      upEvent.clientY > stageBounds.bottom;

    if (isOutsideStage) {
      emit('remove', props.sticker.id);
      isDragging.value = false;
      return;
    }

    const maximumX =
      ((containerElement.clientWidth - stickerElement.offsetWidth) / containerElement.clientWidth) *
      100;
    const maximumY =
      ((containerElement.clientHeight - stickerElement.offsetHeight) /
        containerElement.clientHeight) *
      100;

    emit(
      'move',
      props.sticker.id,
      Math.min(Math.max(props.sticker.x, 0), Math.max(0, maximumX)),
      Math.min(Math.max(props.sticker.y, 0), Math.max(0, maximumY)),
    );
    isDragging.value = false;
  }

  stickerElement.addEventListener('pointermove', move);
  stickerElement.addEventListener('pointerup', stopDragging);
  stickerElement.addEventListener('pointercancel', stopDragging);
}
</script>

<template>
  <div
    :class="[
      'sticker',
      effectClass,
      {
        leaving: sticker.leaving,
        pinned: sticker.pinned,
        dragging: isDragging,
      },
    ]"
    :style="position"
    @pointerdown="startDragging"
  >
    <span class="sticker-effect">
      <span v-if="sticker.effect === 'foil' || sticker.effect === 'gold'" class="sticker-texture" />
    </span>
    <span v-if="sticker.newYearTrim === 'garland'" class="winter-garland" aria-hidden="true">
      <span v-for="side in ['top', 'right', 'bottom', 'left']" :key="side" :class="side">
        <i v-for="n in side === 'top' || side === 'bottom' ? 10 : 5" :key="n" />
      </span>
    </span>
    <NewYearStickerEffect
      v-if="sticker.newYearEffect && sticker.newYearEffect !== 'none'"
      :effect="sticker.newYearEffect"
    />
    <HalloweenStickerEffect v-if="halloweenEffect !== 'none'" :effect="halloweenEffect" />
    <span :class="['tape', 'tape--clear', { 'tape--pinned-top': sticker.pinned }]" />
    <span v-if="sticker.pinned" class="tape tape--clear tape--bottom" />
    <UserBadges :roles="sticker.roles" />
    <b>@{{ sticker.author }}</b>
    <MessageContent :text="sticker.text" :content="sticker.content" :channel="channel" />
    <div v-if="sticker.effect !== 'none'" class="sticker-footer">
      <span class="effect-name"> ✦ {{ effectNames[sticker.effect] }} </span>
    </div>
  </div>
</template>
