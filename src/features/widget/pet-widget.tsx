import { FlexWidget, ImageWidget } from 'react-native-android-widget';

import { petArt } from '@/shared/lib/pet-art';
import { colors } from '@/shared/theme';
import { widgetSpacing } from '@/shared/theme/widget';
import { MOOD_SHORT } from '@/shared/utils/pet';

import { OPEN_PET } from './links';
import type { WidgetPet } from './types';
import { WidgetChip } from './widget-chip';
import { TitleAndDetail, WidgetFrame, WidgetText } from './widget-ui';

const WIDE_WIDTH = 250;
const WIDE_RATIO = 1.4;

type PetWidgetProps = {
  pet: WidgetPet | null;
  width: number;
  height: number;
};

export function PetWidget({ pet, width, height }: PetWidgetProps) {
  if (!pet) {
    return <AdoptPrompt imageSize={Math.max(48, Math.min(width - 24, height - 56))} />;
  }
  if (width >= WIDE_WIDTH && width > height * WIDE_RATIO) {
    return <WidePet pet={pet} imageSize={Math.max(56, Math.min(height - 16, width * 0.45))} />;
  }
  return <TallPet pet={pet} imageSize={Math.max(48, Math.min(width - 20, height - 64))} />;
}

function AdoptPrompt({ imageSize }: { imageSize: number }) {
  return (
    <WidgetFrame
      background="diagonal"
      action={OPEN_PET}
      style={{ alignItems: 'center', justifyContent: 'center', padding: widgetSpacing.lg }}
    >
      <ImageWidget image={petArt('baby', 'happy')} imageWidth={imageSize} imageHeight={imageSize} />
      <WidgetText
        text="Adopten una perrita"
        variant="item"
        lines={1}
        style={{ marginTop: widgetSpacing.xs }}
      />
    </WidgetFrame>
  );
}

type PetLayoutProps = {
  pet: WidgetPet;
  imageSize: number;
};

function WidePet({ pet, imageSize }: PetLayoutProps) {
  return (
    <WidgetFrame
      background="diagonal"
      action={OPEN_PET}
      style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: widgetSpacing.xl }}
    >
      <PetImage pet={pet} imageSize={imageSize} />
      <TitleAndDetail
        title={pet.name}
        detail={MOOD_SHORT[pet.mood]}
        titleVariant="name"
        detailVariant="bodyLarge"
      >
        <FlexWidget
          style={{ flexDirection: 'row', alignItems: 'center', marginTop: widgetSpacing.md }}
        >
          <StreakChip pet={pet} />
          <WidgetText
            text={`Nivel ${pet.level}`}
            variant="label"
            ink={colors.accent}
            style={{ marginLeft: widgetSpacing.md }}
          />
        </FlexWidget>
      </TitleAndDetail>
    </WidgetFrame>
  );
}

function TallPet({ pet, imageSize }: PetLayoutProps) {
  return (
    <WidgetFrame
      background="diagonal"
      action={OPEN_PET}
      style={{ alignItems: 'center', justifyContent: 'space-between', padding: widgetSpacing.lg }}
    >
      <FlexWidget
        style={{
          width: 'match_parent',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <WidgetText text={pet.name} variant="heading" lines={1} />
        <StreakChip pet={pet} />
      </FlexWidget>
      <PetImage pet={pet} imageSize={imageSize} />
      <WidgetText text={MOOD_SHORT[pet.mood]} variant="body" ink={colors.textMuted} lines={1} />
    </WidgetFrame>
  );
}

function PetImage({ pet, imageSize }: PetLayoutProps) {
  return (
    <ImageWidget
      image={petArt(pet.stage, pet.mood)}
      imageWidth={imageSize}
      imageHeight={imageSize}
    />
  );
}

function StreakChip({ pet }: { pet: WidgetPet }) {
  return (
    <WidgetChip
      shape="count"
      text={`🔥 ${pet.streak}`}
      ink={pet.caredToday ? colors.primaryText : colors.textMuted}
      fill={pet.caredToday ? colors.primary : colors.surface}
      style={{ flexDirection: 'row', alignItems: 'center' }}
    />
  );
}
