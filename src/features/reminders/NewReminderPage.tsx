import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/design-system/components/Button';
import { ChoiceList } from '@/design-system/components/ChoiceList';
import { Icon } from '@/design-system/components/Icon';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';
import { Sheet } from '@/design-system/components/Sheet';
import { getPlant } from '@/data/plants';
import { PlantChoice } from '@/features/care-tools/PlantChoice';
import type { CareTask } from '@/lib/reminders';
import { firstDue } from '@/lib/reminders';
import { addReminder } from '@/lib/storage';
import { ReminderRow } from './ReminderRow';
import { EVERY_DAYS, everyText, TASK_CHOICES, timeText } from './tasks';
import styles from './Reminders.module.css';

const pad = (value: number) => String(value).padStart(2, '0');
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/** "3 Jan", for a first day that isn't today. */
const dateText = (date: string) =>
  new Date(`${date}T00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

type Row = 'plant' | 'task' | 'time' | 'repeat';
const TITLES: Record<Row, string> = {
  plant: 'Select Plant',
  task: 'Remind me About',
  time: 'Time',
  repeat: 'Repeat Every',
};

/**
 * Set reminder (`Set_reminder`, `_plant`, `_subject`, `_time`): four rows, as
 * in the frames. Each opens a sheet.
 * Time and repeat start filled in. `?plant=<id>` picks the plant.
 */
export function NewReminderPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const preset = params.get('plant');
  // A scanned plant we have no notes on brings its name along.
  const scannedName = preset && !getPlant(preset) ? params.get('name') : null;
  const [plantId, setPlantId] = useState(
    preset && (getPlant(preset) || scannedName) ? preset : undefined,
  );
  const plantName = plantId
    ? (getPlant(plantId)?.commonName ?? scannedName ?? undefined)
    : undefined;
  const [task, setTask] = useState<CareTask>();
  const [everyDays, setEveryDays] = useState(7);
  const [time, setTime] = useState('09:00');
  const [start, setStart] = useState(today);
  const [errors, setErrors] = useState<{ plant?: string; task?: string; save?: string }>({});
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState<Row | null>(null);
  const plantRef = useRef<HTMLButtonElement>(null);
  const taskRef = useRef<HTMLButtonElement>(null);
  const goBack = () => (location.key === 'default' ? navigate('/reminders') : navigate(-1));

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = {
      ...(plantId ? {} : { plant: 'Choose a plant.' }),
      ...(task ? {} : { task: 'Choose what to do.' }),
    };
    setErrors(next);
    if (!plantId) {
      plantRef.current?.focus();
      return;
    }
    if (!task) {
      taskRef.current?.focus();
      return;
    }
    setSaving(true);
    try {
      await addReminder({
        plantId,
        ...(plantName && !getPlant(plantId) && { plantName }),
        task,
        everyDays,
        time,
        nextDue: firstDue(start, time),
      });
      navigate('/reminders', { replace: true, state: { saved: true } });
    } catch {
      setErrors({
        save: "This browser isn't letting the app save on this device. Private browsing often blocks it.",
      });
      setSaving(false);
    }
  }

  const timeShown = timeText(new Date(`${start}T${time}`));

  return (
    <div className={styles.screen}>
      <ScreenHeader title="Set Reminder" onBack={goBack} />
      <form className={styles.form} onSubmit={(event) => void save(event)} noValidate>
        <ul className={styles.setRows} aria-label="Reminder">
          <ReminderRow
            rowRef={plantRef}
            icon="plant-pot"
            label="Plant"
            value={plantName}
            error={plantId ? undefined : errors.plant}
            onOpen={() => setOpen('plant')}
          />
          <ReminderRow
            rowRef={taskRef}
            icon={task === 'water' ? 'water' : 'comment'}
            label="Remind me About"
            value={TASK_CHOICES.find((choice) => choice.value === task)?.label}
            error={task ? undefined : errors.task}
            onOpen={() => setOpen('task')}
          />
          <ReminderRow
            icon="clock"
            label="Time"
            value={start === today() ? timeShown : `${timeShown}, from ${dateText(start)}`}
            onOpen={() => setOpen('time')}
          />
          <ReminderRow
            icon="repeat"
            label="Repeat Every"
            value={everyText(everyDays)}
            onOpen={() => setOpen('repeat')}
          />
        </ul>

        {errors.save && (
          <p className={styles.error} role="alert">
            <Icon name="warning" size="sm" />
            {errors.save}
          </p>
        )}
        <Button type="submit" fullWidth loading={saving} loadingLabel="saving">
          Set Reminder
        </Button>
        <Link to="/reminders" className={styles.textLink}>
          See all reminders
        </Link>
      </form>

      <Sheet open={open !== null} onClose={() => setOpen(null)} title={open ? TITLES[open] : ''}>
        <div className={styles.sheet}>
          {open === 'plant' && (
            <PlantChoice value={plantId} onChange={setPlantId} error={undefined} />
          )}
          {open === 'task' && (
            <ChoiceList
              legend={TITLES.task}
              hideLegend
              choices={TASK_CHOICES}
              value={task}
              onChange={setTask}
            />
          )}
          {open === 'time' && (
            <>
              <label className={styles.field}>
                <span className={styles.label}>Time</span>
                <input
                  type="time"
                  className={styles.input}
                  value={time}
                  required
                  onChange={(event) => setTime(event.target.value || '09:00')}
                />
              </label>
              <label className={styles.field}>
                <span className={styles.label}>Starting</span>
                <input
                  type="date"
                  className={styles.input}
                  value={start}
                  min={today()}
                  required
                  onChange={(event) => setStart(event.target.value || today())}
                />
              </label>
            </>
          )}
          {open === 'repeat' && (
            <label className={styles.field}>
              <span className={styles.label}>How often</span>
              <select
                className={styles.input}
                value={everyDays}
                onChange={(event) => setEveryDays(Number(event.target.value))}
              >
                {EVERY_DAYS.map((days) => (
                  <option key={days} value={days}>
                    {everyText(days)}
                  </option>
                ))}
              </select>
            </label>
          )}
          <Button fullWidth onClick={() => setOpen(null)}>
            Done
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
