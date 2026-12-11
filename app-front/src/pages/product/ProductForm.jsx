import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import InputText from '@/components/InputText.jsx';
import InputTextArea from '@/components/InputTextArea.jsx';
import { PRODUCT_CATEGORY_OPTIONS, STATUS_OPTIONS } from "@/lib/utils.js";

/** Product form on the shared 12-column form grid. */
export default function ProductForm({ values, onChange }) {
  return (
    <FormGrid>
      <FormColumn span={2}>
        <InputText
          label="Product Code (auto)"
          disabled
          placeholder="Auto-generated"
          value={values.product_code ?? ''}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputText
          label="Name"
          required
          value={values.name_en ?? ''}
          onChange={(event) => onChange('name_en', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={1}>
        <Dropdown
          label="Status"
          required
          options={STATUS_OPTIONS}
          value={values.status ?? ''}
          onChange={(event) => onChange('status', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={5}>
        <InputText
          label="Name (Bangla)"
          value={values.name_bn ?? ''}
          onChange={(event) => onChange('name_bn', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <Dropdown
          label="Category"
          required
          options={PRODUCT_CATEGORY_OPTIONS}
          value={values.product_category ?? ''}
          onChange={(event) => onChange('product_category', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={10}>
        <InputTextArea
          label="Description"
          value={values.description ?? ''}
          onChange={(event) => onChange('description', event.target.value)}
        />
      </FormColumn>
    </FormGrid>
  );
}
