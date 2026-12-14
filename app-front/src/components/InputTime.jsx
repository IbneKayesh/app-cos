import InputCalendar from '@/components/InputCalendar.jsx';

/** Time picker. Same props as InputCalendar, fixed to the time mode. */
export default function InputTime({ ...props }) {
  return <InputCalendar type="time" {...props} />;
}
