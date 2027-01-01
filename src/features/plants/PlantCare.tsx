import { Disclosure } from '@/design-system/components/Disclosure';
import {
  careGroups,
  difficultyLabel,
  humidityLabel,
  lightLabel,
  pests,
  plantProfile,
  propagation,
  temperatureLabel,
  waterLabel,
} from '@/data/plants';
import type { Plant } from '@/data/plants';
import { CareTopic } from './CareTopic';
import styles from './PlantPage.module.css';

export type PlantCareProps = {
  plant: Plant;
};

/** Care tab: five cards that open and close, each a short answer first, then the how. */
export function PlantCare({ plant }: PlantCareProps) {
  const profile = plantProfile(plant);
  const care = careGroups[profile.group];

  return (
    <div className={styles.cards}>
      <Disclosure title="Watering & Soil" icon="water" defaultOpen>
        <CareTopic title="Water" label={waterLabel[plant.water.level]} text={plant.water.text} />
        <CareTopic title="Soil" {...care.soil} />
      </Disclosure>
      <Disclosure title="Light & Temperature" icon="light">
        <CareTopic title="Light" label={lightLabel[plant.light.level]} text={plant.light.text} />
        <CareTopic
          title="Temperature"
          label={temperatureLabel(profile.temperature)}
          text={care.warmth}
        />
        <CareTopic
          title="Humidity"
          label={humidityLabel[plant.humidity.level]}
          text={plant.humidity.text}
        />
      </Disclosure>
      <Disclosure title="Fertilizing & Maintenance" icon="sprout">
        <CareTopic title="Fertilizing" {...care.feeding} />
        <CareTopic title="Repotting" {...care.repotting} />
        <CareTopic title="Trimming and cleaning" text={care.upkeep} />
      </Disclosure>
      <Disclosure title="Growing & Propagation" icon="potted-plant">
        <CareTopic
          title="How easy it is"
          label={difficultyLabel[plant.difficulty.level]}
          text={plant.difficulty.text}
        />
        {profile.propagation.map((id) => (
          <CareTopic
            key={id}
            title={`New plants: ${lowerFirst(propagation[id].label)}`}
            text={propagation[id].text}
          />
        ))}
      </Disclosure>
      <Disclosure title="Pests & Problems" icon="bug">
        <CareTopic title="What the plant tells you" text={care.problems} />
        {profile.pests.map((id) => (
          <CareTopic key={id} title={pests[id].label} text={pests[id].text} />
        ))}
      </Disclosure>
    </div>
  );
}

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}
