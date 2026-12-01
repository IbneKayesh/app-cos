import cx from "../lib/cx";

/**
 * FormActions — the button row that ends a form (Discard / Cancel / Save), so
 * pages don't repeat the same flex recipe.
 *
 *   <FormActions bordered>
 *     <Button label="Cancel" variant="neutral" outlined />
 *     <Button label="Save" icon={<IconSave />} />
 *   </FormActions>
 *
 * Pass `left` for content pinned to the opposite edge (e.g. a hint). Props:
 * align (left|center|right|between), bordered, left, hidden, className.
 */
const FormActions = ({
  align = "right",
  bordered = false,
  left = null,
  hidden = false,
  children,
  className = null,
  ...rest
}) => (
  <div
    className={cx(
      "form-actions",
      `is-${align}`,
      bordered && "is-bordered",
      className,
      hidden && "d-none",
    )}
    {...rest}
  >
    {left && <div className="form-actions-left">{left}</div>}
    <div className="form-actions-buttons">{children}</div>
  </div>
);

export default FormActions;
