import { useEffect, useId, useRef, type FormEvent, type ReactNode } from 'react';

export interface Field { name: string; label: string; value?: string; required?: boolean;
  type?: 'text' | 'date' | 'multiline'; options?: ReadonlyArray<readonly [string, string]>; }
export type FormValues = Readonly<Record<string, string>>;

interface Props {
  title: string; submitLabel: string; fields?: readonly Field[]; children?: ReactNode;
  onCancel: () => void; onSubmit: (values: FormValues) => boolean;
}

export function FormDialog({ title, submitLabel, fields = [], children, onCancel, onSubmit }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const element = ref.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values: Record<string, string> = {}; new FormData(event.currentTarget).forEach((value, name) => { values[name] = String(value).trim(); });
    if (fields.some(field => field.required && !values[field.name])) {
      const field = fields.find(item => item.required && !values[item.name]);
      const input = field && event.currentTarget.elements.namedItem(field.name);
      if (input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement) {
        input.setCustomValidity('Enter a value.');
        input.reportValidity();
      }
      return;
    }
    if (onSubmit(values)) onCancel();
  }
  return <dialog ref={ref} className="form-dialog" aria-labelledby={titleId} onCancel={onCancel}>
    <form className="card" onSubmit={submit}>
      <h3 id={titleId} className="ser">{title}</h3>
      {children}
      {fields.map(field => <label key={field.name}>{field.label}
        {field.options ? <select name={field.name} defaultValue={field.value} required={field.required}>
          {field.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select> : field.type === 'multiline' ? <textarea rows={4} name={field.name}
          defaultValue={field.value} required={field.required} onInput={event => event.currentTarget.setCustomValidity('')} /> :
          <input type={field.type ?? 'text'} name={field.name} defaultValue={field.value} required={field.required}
          onInput={event => event.currentTarget.setCustomValidity('')} />}
      </label>)}
      <div className="btns"><button type="button" className="ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="pri">{submitLabel}</button></div>
    </form>
  </dialog>;
}
