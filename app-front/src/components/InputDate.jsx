import InputCalendar from '@/components/InputCalendar.jsx';

/** Date picker. Same props as InputCalendar, fixed to the date mode. */
export default function InputDate({ ...props }) {
  return <InputCalendar type="date" {...props} />;
}
