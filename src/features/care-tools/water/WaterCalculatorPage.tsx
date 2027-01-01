import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/design-system/components/Button';
import { ChoiceList } from '@/design-system/components/ChoiceList';
import { Sheet } from '@/design-system/components/Sheet';
import { getPlant } from '@/data/plants';
import { HomePage } from '@/features/home/HomePage';
import { figmaImage } from '@/lib/images';
import { wateringPlan } from '@/lib/watering';
import { Measure } from './Measure';
import { CELSIUS, CENTIMETERS, FAHRENHEIT, INCHES, PERCENT } from './measures';
import { PlantStep } from './PlantStep';
import { PLACE_CHOICES, START, STEPS, TITLES } from './steps';
import type { Answers, Step } from './steps';
import { WaterResult } from './WaterResult';
import styles from './WaterCalculator.module.css';

/**
 * Water calculator (`Water_calculator 1–7`): a sheet over Home, the same
 * height for every step. Five questions, one Next button, then the result.
 * Back is beside the title; ×, Escape or a swipe down closes it.
 */
export function WaterCalculatorPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const formId = useId();
  const [step, setStep] = useState<Step>('plant');
  const [answers, setAnswers] = useState<Answers>(START);
  const [error, setError] = useState<string>();
  const [fahrenheit, setFahrenheit] = useState(false);
  const [inches, setInches] = useState(false);
  const [milliliters, setMilliliters] = useState(true);
  const firstChoice = useRef<HTMLInputElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // After moving to another question, start reading from its title.
  useEffect(() => {
    if (moved.current) title.current?.focus();
  }, [step]);

  const index = STEPS.indexOf(step);
  const previous = STEPS[index - 1];
  const plant = answers.plant ? getPlant(answers.plant) : undefined;
  const plan =
    step === 'result' && plant && answers.place
      ? wateringPlan({ ...answers, need: plant.water.level, place: answers.place })
      : undefined;

  const close = () => (location.key === 'default' ? navigate('/') : navigate(-1));

  function go(target: Step | undefined) {
    if (!target) return;
    moved.current = true;
    setError(undefined);
    setStep(target);
  }

  function answer(patch: Partial<Answers>) {
    setAnswers((current) => ({ ...current, ...patch }));
    setError(undefined);
  }

  function next(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step !== 'result' && answers[step] === undefined) {
      setError('Choose one to continue.');
      firstChoice.current?.focus();
      return;
    }
    go(STEPS[index + 1]);
  }

  return (
    <>
      {/* Home stays behind the sheet, as in Figma; the modal sheet makes it inert. */}
      <HomePage />
      <Sheet
        open
        onClose={close}
        onBack={previous && (() => go(previous))}
        title={TITLES[step]}
        titleRef={title}
        hideTitle={step === 'result'}
        art={
          step === 'result' && (
            // Hilal's watered succulent; decorative, the text says the answer.
            <img
              src={figmaImage('care-tools/water-calculator-result')}
              alt=""
              className={styles.resultArt}
              decoding="async"
            />
          )
        }
        footer={
          step === 'result' ? (
            <Button fullWidth onClick={close}>
              Close
            </Button>
          ) : (
            <Button type="submit" form={formId} fullWidth>
              Next
            </Button>
          )
        }
      >
        {plan ? (
          <WaterResult plan={plan} milliliters={milliliters} onMillilitersChange={setMilliliters} />
        ) : (
          <form id={formId} onSubmit={next} noValidate>
            {step === 'plant' && (
              <PlantStep
                value={answers.plant}
                onChange={(plantId) => answer({ plant: plantId })}
                error={error}
                firstRef={firstChoice}
              />
            )}
            {step === 'place' && (
              <ChoiceList
                legend={TITLES.place}
                hideLegend
                choices={PLACE_CHOICES}
                value={answers.place}
                onChange={(place) => answer({ place })}
                error={error}
                firstRef={firstChoice}
              />
            )}
            {step === 'humidity' && (
              <Measure
                key="humidity"
                label="Humidity"
                unit={PERCENT}
                value={answers.humidity}
                onChange={(humidity) => answer({ humidity })}
              />
            )}
            {step === 'temperature' && (
              <Measure
                key="temperature"
                label="Temperature"
                unit={CELSIUS}
                other={{
                  unit: FAHRENHEIT,
                  toggleLabel: 'Use Celsius',
                  active: fahrenheit,
                  onActiveChange: setFahrenheit,
                }}
                value={answers.temperature}
                onChange={(temperature) => answer({ temperature })}
              />
            )}
            {step === 'pot' && (
              <Measure
                key="pot"
                label="Pot diameter"
                unit={CENTIMETERS}
                other={{
                  unit: INCHES,
                  toggleLabel: 'Use Meter',
                  active: inches,
                  onActiveChange: setInches,
                }}
                value={answers.pot}
                onChange={(pot) => answer({ pot })}
              />
            )}
          </form>
        )}
      </Sheet>
    </>
  );
}
