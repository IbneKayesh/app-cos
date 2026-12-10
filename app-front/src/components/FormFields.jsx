import Dropdown from './Dropdown.jsx';
import Input from './Input.jsx';

/**
 * Renders a resource's `fields` config inside a form grid.
 * `onChange(name, value)` is called with the edited field.
 */
export default function FormFields({ fields, values, editing, optionsFor, onChange }) {
  const isEdit = Boolean(editing?.id);

  return (
    <div className="form-grid">
      {fields.map((field) => {
        const shared = {
          key: field.name,
          label: field.label,
          wide: field.wide,
          required: field.required && !(field.onlyOnCreate && isEdit),
          value: values[field.name] ?? '',
          onChange: (event) => onChange(field.name, event.target.value),
        };

        if (field.type === 'select') {
          return <Dropdown {...shared} options={optionsFor(field)} />;
        }

        return (
          <Input
            {...shared}
            type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
            step={field.type === 'number' ? 'any' : undefined}
            multiline={field.type === 'textarea'}
            placeholder={
              field.onlyOnCreate && isEdit ? 'Leave blank to keep current' : undefined
            }
          />
        );
      })}
    </div>
  );
}
